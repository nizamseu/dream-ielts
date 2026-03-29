import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/api-error";
import { Permission, PERMISSIONS } from "@dream-ielts/shared";

export function rbacMiddleware(requiredPermissions: Permission[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        throw ApiError.unauthorized();
      }

      // 1. Super Admin checking (Platform manage implies all permissions)
      const globalPermissions = req.user.globalRole?.permissions || [];
      if (globalPermissions.includes(PERMISSIONS.PLATFORM_MANAGE)) {
        return next();
      }

      // Check if requirement met by Global Role
      const hasGlobalPermission = requiredPermissions.every((rp) => globalPermissions.includes(rp));
      if (hasGlobalPermission && requiredPermissions.length > 0) {
         return next();
      }

      // 2. Organization Role check (Requires tenantMiddleware prior)
      if (!req.role) {
        throw ApiError.forbidden("Access denied. No active organizational role found.");
      }

      const orgPermissions = req.role.permissions || [];
      const hasOrgPermission = requiredPermissions.every((p) => orgPermissions.includes(p));

      if (!hasOrgPermission) {
        throw ApiError.forbidden(
          `Insufficient permissions. Requires: ${requiredPermissions.join(", ")}`
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
