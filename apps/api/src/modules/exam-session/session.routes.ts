import { Router, Request, Response, NextFunction } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { subscriptionMiddleware } from "../../middleware/subscription.middleware";
import { validate } from "../../middleware/validate.middleware";
import { startExamSessionSchema, saveAnswerSchema } from "@dream-ielts/shared";
import { ExamTemplate } from "../../models/exam-template.model";
import { ExamSession } from "../../models/exam-session.model";
import { ApiResponse } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";
import { SubscriptionService } from "../subscription/subscription.service";

const router = Router();
const subService = new SubscriptionService();

router.use(authMiddleware());
router.use(tenantMiddleware());

// POST /exam-sessions/start — Start exam session
router.post(
  "/start",
  subscriptionMiddleware("mockTests"),
  validate(startExamSessionSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { examTemplateId } = req.body;
      const userId = req.user!.id;

      // Load template
      const template = await ExamTemplate.findById(examTemplateId);
      if (!template || template.status !== "published") {
        throw ApiError.notFound("Exam not found or not published");
      }

      // Check scheduling
      const now = new Date();
      if (template.availableFrom && now < template.availableFrom) {
        throw ApiError.badRequest("Exam not yet available");
      }
      if (template.availableUntil && now > template.availableUntil) {
        throw ApiError.badRequest("Exam is no longer available");
      }

      // Check max attempts
      const attempts = await ExamSession.countDocuments({
        examTemplateId,
        userId,
        status: { $in: ["completed", "submitted", "evaluating"] },
      });
      if (attempts >= (template.settings?.maxAttempts || 1)) {
        throw ApiError.badRequest("Maximum attempts reached");
      }

      // Check for existing active session (resume)
      const activeSession = await ExamSession.findOne({
        examTemplateId,
        userId,
        status: { $in: ["in_progress", "paused"] },
      });

      if (activeSession) {
        activeSession.status = "in_progress";
        activeSession.isConnected = true;
        activeSession.lastHeartbeat = now;
        await activeSession.save();
        return ApiResponse.success(res, activeSession, "Session resumed");
      }

      // Create new session
      const session = new ExamSession({
        examTemplateId,
        userId,
        organizationId: req.organizationId,
        status: "in_progress",
        startedAt: now,
        timer: {
          totalDuration: template.settings?.totalDuration || 
            template.sections.reduce((sum: number, s: any) => sum + s.duration, 0),
          elapsedSeconds: 0,
          lastSyncAt: now,
          sectionTimers: template.sections.map((s: any) => ({
            sectionType: s.sectionType,
            sectionOrder: s.order,
            duration: s.duration,
            elapsedSeconds: 0,
            isLocked: false,
          })),
        },
        answers: [],
        isConnected: true,
        lastHeartbeat: now,
        attemptNumber: attempts + 1,
        clientInfo: {
          ip: req.ip,
          userAgent: req.headers["user-agent"],
        },
      });

      await session.save();

      // Deduct mock test credit
      const access = await subService.getUserAccess(userId);
      if (access.subscription) {
        await subService.consumeCredits(
          access.subscription.id,
          "MOCK_TEST",
          1,
          { examTemplateId, sessionId: session._id.toString() }
        );
      }

      ApiResponse.created(res, session, "Exam session started");
    } catch (error) {
      next(error);
    }
  }
);

// GET /exam-sessions — List my sessions
router.get(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filter: any = { userId: req.user!.id };
      if (req.query.status) filter.status = req.query.status;

      const sessions = await ExamSession.find(filter)
        .populate("examTemplateId", "title type")
        .sort({ createdAt: -1 })
        .lean();

      ApiResponse.success(res, sessions);
    } catch (error) {
      next(error);
    }
  }
);

// GET /exam-sessions/evaluations — List sessions requiring manual grading
router.get(
  "/admin/evaluations",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filter: any = { 
         status: { $in: ["submitted", "evaluating", "completed"] }
      };
      if (req.organizationId) {
         filter.organizationId = req.organizationId;
      }

      const sessions = await ExamSession.find(filter)
        .populate("examTemplateId", "title type")
        .sort({ submittedAt: -1 })
        .limit(50)
        .lean();

      // We don't have user population for mongodb natively to postgres auth, 
      // but we return the raw user IDs here for the dashboard.
      ApiResponse.success(res, sessions);
    } catch (error) {
      next(error);
    }
  }
);

// GET /exam-sessions/:id — Get session state
router.get(
  "/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await ExamSession.findById(req.params.id)
        .populate("examTemplateId")
        .lean();

      if (!session) throw ApiError.notFound("Session not found");
      ApiResponse.success(res, session);
    } catch (error) {
      next(error);
    }
  }
);

// POST /exam-sessions/:id/answer — Save answer (REST fallback)
router.post(
  "/:id/answer",
  validate(saveAnswerSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await ExamSession.findById(req.params.id);
      if (!session || session.status !== "in_progress") {
        throw ApiError.badRequest("Session not active");
      }

      const { questionId, sectionType, response, timeSpent, isMarkedForReview } = req.body;

      const existingIdx = session.answers.findIndex(
        (a: any) => a.questionId?.toString() === questionId
      );

      const answerData = {
        questionId,
        sectionType,
        response,
        answeredAt: new Date(),
        timeSpent: timeSpent || 0,
        isMarkedForReview: isMarkedForReview || false,
        changeCount: 0,
      };

      if (existingIdx >= 0) {
        (answerData as any).changeCount = (session.answers[existingIdx] as any).changeCount + 1;
        session.answers[existingIdx] = answerData as any;
      } else {
        session.answers.push(answerData as any);
      }

      await session.save();
      ApiResponse.success(res, { savedAt: new Date() }, "Answer saved");
    } catch (error) {
      next(error);
    }
  }
);

// POST /exam-sessions/:id/submit — Submit exam
router.post(
  "/:id/submit",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const session = await ExamSession.findById(req.params.id);
      if (!session || !["in_progress", "paused"].includes(session.status)) {
        throw ApiError.badRequest("Session cannot be submitted");
      }

      session.status = "submitted";
      session.submittedAt = new Date();
      session.isConnected = false;
      await session.save();

      // TODO: Trigger auto-grading for listening/reading sections
      // This would be done via a background job in production

      ApiResponse.success(res, session, "Exam submitted successfully");
    } catch (error) {
      next(error);
    }
  }
);

export const examSessionRoutes = router;
