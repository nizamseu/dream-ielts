import { Router, Request, Response, NextFunction } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { rbacMiddleware } from "../../middleware/rbac.middleware";
import { PERMISSIONS } from "@dream-ielts/shared";
import { validate } from "../../middleware/validate.middleware";
import { createExamTemplateSchema, updateExamTemplateSchema } from "@dream-ielts/shared";
import { ExamTemplate } from "../../models/exam-template.model";
import { ApiResponse } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";

const router = Router();

router.use(authMiddleware());
router.use(tenantMiddleware());

// POST /exams — Create exam template
router.post(
  "/",
  rbacMiddleware([PERMISSIONS.EXAMS_EDIT]),
  validate(createExamTemplateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const template = new ExamTemplate({
        ...req.body,
        createdBy: req.user!.id,
        organizationId: req.organizationId,
      });
      await template.save();
      ApiResponse.created(res, template, "Exam template created");
    } catch (error) {
      next(error);
    }
  }
);

// GET /exams — List exam templates
router.get(
  "/",
  rbacMiddleware([PERMISSIONS.EXAMS_VIEW]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const skip = (page - 1) * limit;
      const status = req.query.status as string;
      const type = req.query.type as string;

      const filter: any = {};

      // Tenant scoping
      if (req.user!.globalRole !== "SUPER_ADMIN") {
        filter.organizationId = req.organizationId || null;
      }

      if (status) filter.status = status;
      if (type) filter.type = type;

      const [data, total] = await Promise.all([
        ExamTemplate.find(filter)
          .skip(skip)
          .limit(limit)
          .sort({ createdAt: -1 })
          .lean(),
        ExamTemplate.countDocuments(filter),
      ]);

      ApiResponse.paginated(res, data, total, page, limit);
    } catch (error) {
      next(error);
    }
  }
);

// GET /exams/:id — Get exam template
router.get(
  "/:id",
  rbacMiddleware([PERMISSIONS.EXAMS_VIEW]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const template = await ExamTemplate.findById(req.params.id)
        .populate("sections.questionGroups.questions.questionId")
        .lean();

      if (!template) throw ApiError.notFound("Exam template not found");
      ApiResponse.success(res, template);
    } catch (error) {
      next(error);
    }
  }
);

// PATCH /exams/:id — Update exam template
router.patch(
  "/:id",
  rbacMiddleware([PERMISSIONS.EXAMS_EDIT]),
  validate(updateExamTemplateSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const template = await ExamTemplate.findByIdAndUpdate(
        req.params.id,
        { $set: req.body },
        { new: true, runValidators: true }
      );

      if (!template) throw ApiError.notFound("Exam template not found");
      ApiResponse.success(res, template, "Exam template updated");
    } catch (error) {
      next(error);
    }
  }
);

// POST /exams/:id/publish — Publish exam
router.post(
  "/:id/publish",
  rbacMiddleware([PERMISSIONS.EXAMS_EDIT]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const template = await ExamTemplate.findByIdAndUpdate(
        req.params.id,
        { $set: { status: "published" } },
        { new: true }
      );

      if (!template) throw ApiError.notFound("Exam template not found");
      ApiResponse.success(res, template, "Exam published");
    } catch (error) {
      next(error);
    }
  }
);

// POST /exams/:id/duplicate — Duplicate exam template
router.post(
  "/:id/duplicate",
  rbacMiddleware([PERMISSIONS.EXAMS_EDIT]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const original = await ExamTemplate.findById(req.params.id).lean();
      if (!original) throw ApiError.notFound("Exam template not found");

      const { _id, createdAt, updatedAt, stats, ...rest } = original as any;
      const duplicate = new ExamTemplate({
        ...rest,
        title: `${original.title} (Copy)`,
        status: "draft",
        createdBy: req.user!.id,
        stats: { totalAttempts: 0, avgBandScore: 0, completionRate: 0 },
      });

      await duplicate.save();
      ApiResponse.created(res, duplicate, "Exam duplicated");
    } catch (error) {
      next(error);
    }
  }
);

// DELETE /exams/:id — Archive exam
router.delete(
  "/:id",
  rbacMiddleware([PERMISSIONS.EXAMS_DELETE]),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const template = await ExamTemplate.findByIdAndUpdate(
        req.params.id,
        { $set: { status: "archived" } },
        { new: true }
      );

      if (!template) throw ApiError.notFound("Exam template not found");
      ApiResponse.success(res, template, "Exam archived");
    } catch (error) {
      next(error);
    }
  }
);

export const examRoutes = router;
