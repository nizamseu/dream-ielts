import { Router, Request, Response, NextFunction } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { rbacMiddleware } from "../../middleware/rbac.middleware";
import { PERMISSIONS } from "@dream-ielts/shared";
import { validate } from "../../middleware/validate.middleware";
import { Question } from "../../models/question.model";
import { ApiResponse } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";
import { z } from "zod";

const router = Router();

router.use(authMiddleware());
router.use(tenantMiddleware());

const createQuestionSchema = z.object({
  code: z.string().min(1),
  section: z.enum(["listening", "reading", "writing", "speaking"]),
  questionType: z.string().min(1),
  difficulty: z.enum(["easy", "medium", "hard"]).default("medium"),
  tags: z.array(z.string()).default([]),
  content: z.object({
    instruction: z.string().min(1),
    audioUrl: z.string().url().optional(),
    audioTranscript: z.string().optional(),
    passage: z.string().optional(),
    passageTitle: z.string().optional(),
    prompt: z.string().optional(),
    taskType: z.string().optional(),
    graphImageUrl: z.string().url().optional(),
    speakingPrompt: z.string().optional(),
    preparationTime: z.number().optional(),
    speakingTime: z.number().optional(),
    followUpQuestions: z.array(z.string()).optional(),
  }),
  items: z.array(z.any()).min(1),
  estimatedTime: z.number().optional(),
  status: z.enum(["draft", "review", "published"]).default("draft"),
});

// POST /questions — Create question
router.post(
  "/",
  rbacMiddleware([PERMISSIONS.QUESTIONS_MANAGE]),
  validate(createQuestionSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const question = new Question({
        ...req.body,
        createdBy: req.user!.id,
        organizationId: req.organizationId,
        totalPoints: req.body.items.reduce(
          (sum: number, item: any) => sum + (item.points || 1),
          0
        ),
      });
      await question.save();
      ApiResponse.created(res, question, "Question created");
    } catch (error) {
      next(error);
    }
  }
);

// GET /questions — List questions
router.get(
  "/",
  rbacMiddleware([PERMISSIONS.QUESTIONS_MANAGE]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const skip = (page - 1) * limit;

      const filter: any = {};

      // Tenant scoping
      if (req.user!.globalRole !== "SUPER_ADMIN") {
        filter.$or = [
          { organizationId: req.organizationId },
          { organizationId: null }, // Platform-wide questions
        ];
      }

      if (req.query.section) filter.section = req.query.section;
      if (req.query.questionType) filter.questionType = req.query.questionType;
      if (req.query.difficulty) filter.difficulty = req.query.difficulty;
      if (req.query.status) filter.status = req.query.status;
      if (req.query.search) {
        filter["content.instruction"] = {
          $regex: req.query.search,
          $options: "i",
        };
      }

      const [data, total] = await Promise.all([
        Question.find(filter)
          .select("-items.correctAnswer -items.acceptableAnswers -content.audioTranscript")
          .skip(skip)
          .limit(limit)
          .sort({ createdAt: -1 })
          .lean(),
        Question.countDocuments(filter),
      ]);

      ApiResponse.paginated(res, data, total, page, limit);
    } catch (error) {
      next(error);
    }
  }
);

// GET /questions/:id — Get question detail (with answers for admin/teacher)
router.get(
  "/:id",
  rbacMiddleware([PERMISSIONS.QUESTIONS_MANAGE]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const question = await Question.findById(req.params.id).lean();
      if (!question) throw ApiError.notFound("Question not found");
      ApiResponse.success(res, question);
    } catch (error) {
      next(error);
    }
  }
);

// PATCH /questions/:id — Update question
router.patch(
  "/:id",
  rbacMiddleware([PERMISSIONS.QUESTIONS_MANAGE]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const question = await Question.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true }
      );
      if (!question) throw ApiError.notFound("Question not found");
      ApiResponse.success(res, question, "Question updated");
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /questions/:id — Archive question
router.delete(
  "/:id",
  rbacMiddleware([PERMISSIONS.QUESTIONS_MANAGE]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const question = await Question.findByIdAndUpdate(
        req.params.id,
        { $set: { status: "archived" } },
        { new: true }
      );
      if (!question) throw ApiError.notFound("Question not found");
      ApiResponse.success(res, question, "Question archived");
    } catch (error) {
      next(error);
    }
  }
);

export const questionRoutes = router;
