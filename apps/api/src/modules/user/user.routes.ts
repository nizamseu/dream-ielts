import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { rbacMiddleware } from "../../middleware/rbac.middleware";
import { prisma } from "../../lib/prisma";
import { ApiResponse } from "../../utils/api-response";
import { ApiError } from "../../utils/api-error";
import { PERMISSIONS } from "@dream-ielts/shared";

const router = Router();

router.use(authMiddleware());
router.use(tenantMiddleware(false));

// POST /users — Create user manually
router.post("/", rbacMiddleware([PERMISSIONS.PLATFORM_MANAGE]), async (req, res, next) => {
  try {
    const { email, name, password, roleId } = req.body;
    
    // Check if user already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw ApiError.badRequest("User with this email already exists");

    const user = await prisma.user.create({
      data: {
        email,
        name,
        roleId, // Assign global role
        emailVerified: true,
      },
      select: { id: true, email: true, name: true, roleId: true }
    });

    ApiResponse.created(res, user, "User created manually");
  } catch (error) {
    next(error);
  }
});

// GET /users — List all users (super admin only)
router.get("/", rbacMiddleware([PERMISSIONS.PLATFORM_MANAGE]), async (req, res, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string;
    const skip = (page - 1) * limit;

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" as const } },
            { email: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          email: true,
          name: true,
          image: true,
          globalRole: true,
          status: true,
          createdAt: true,
          lastLoginAt: true,
          _count: { select: { memberships: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    ApiResponse.paginated(res, data, total, page, limit);
  } catch (error) {
    next(error);
  }
});

// GET /users/:id — Get user details
router.get("/:id", rbacMiddleware([PERMISSIONS.PLATFORM_MANAGE]), async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        phone: true,
        globalRole: true,
        status: true,
        createdAt: true,
        lastLoginAt: true,
        memberships: {
          include: {
            organization: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });

    if (!user) throw ApiError.notFound("User not found");
    ApiResponse.success(res, user);
  } catch (error) {
    next(error);
  }
});

// PATCH /users/:id/status — Suspend/activate user
router.patch("/:id/status", rbacMiddleware([PERMISSIONS.PLATFORM_MANAGE]), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!["ACTIVE", "SUSPENDED", "DEACTIVATED"].includes(status)) {
      throw ApiError.badRequest("Invalid status");
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { status },
      select: { id: true, email: true, name: true, status: true },
    });

    ApiResponse.success(res, user, "User status updated");
  } catch (error) {
    next(error);
  }
});

export const userRoutes = router;
