import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { ApiError } from "../utils/api-error";

export function tenantMiddleware(requireMembership = true) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw ApiError.unauthorized();
      }

      const organizationId = req.headers["x-organization-id"] as string | undefined;
      
      // If no org ID is provided in header, we check if route allows it
      if (!organizationId) {
        if (requireMembership && !req.user.globalRole?.permissions.includes("platform:manage")) {
          throw ApiError.badRequest("x-organization-id header is required");
        }
        return next();
      }

      const organization = await prisma.organization.findUnique({
        where: { id: organizationId },
      });

      if (!organization) {
        throw ApiError.notFound("Organization not found");
      }

      if (organization.status !== "ACTIVE") {
        throw ApiError.forbidden("Organization is suspended or deactivated");
      }

      req.organizationId = organization.id;
      req.organization = organization;

      // Verify membership and fetch role
      const membership = await prisma.membership.findUnique({
        where: {
          userId_organizationId: {
            userId: req.user.id,
            organizationId: organization.id,
          },
        },
        include: { role: true },
      });

      // Super Admins bypass membership check
      if (!membership && req.user.globalRole?.permissions.includes("platform:manage")) {
        return next();
      }

      if (requireMembership && !membership) {
        throw ApiError.forbidden("You do not belong to this organization");
      }

      if (membership) {
        if (membership.status !== "ACTIVE") {
          throw ApiError.forbidden("Your membership in this organization is suspended");
        }
        req.role = membership.role;
      }

      next();
    } catch (error) {
      if (error instanceof ApiError) {
        next(error);
      } else {
        next(ApiError.internal("Tenant verification failed"));
      }
    }
  };
}
