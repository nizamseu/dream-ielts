import { Router } from "express";
import { RoleController } from "./role.controller";
import { authMiddleware } from "../../middleware/auth.middleware";
import { rbacMiddleware } from "../../middleware/rbac.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { PERMISSIONS } from "@dream-ielts/shared";

export const roleRoutes = Router();

// Routes inside an Organization
roleRoutes.get(
  "/org",
  authMiddleware(),
  tenantMiddleware(true),
  rbacMiddleware([PERMISSIONS.ROLES_MANAGE]),
  RoleController.getRoles
);

roleRoutes.post(
  "/org",
  authMiddleware(),
  tenantMiddleware(true),
  rbacMiddleware([PERMISSIONS.ROLES_MANAGE]),
  RoleController.createRole
);

// Platform routes (Super Admin)
roleRoutes.get(
  "/platform",
  authMiddleware(),
  tenantMiddleware(false),
  rbacMiddleware([PERMISSIONS.PLATFORM_MANAGE]),
  RoleController.getRoles
);

roleRoutes.post(
  "/platform",
  authMiddleware(),
  tenantMiddleware(false),
  rbacMiddleware([PERMISSIONS.PLATFORM_MANAGE]),
  RoleController.createRole
);

// Generic Edit/Delete checks ownership inside controller
roleRoutes.put(
  "/:id",
  authMiddleware(),
  tenantMiddleware(false), // Optional tenant depending on if they send org header
  RoleController.updateRole
);

roleRoutes.delete(
  "/:id",
  authMiddleware(),
  tenantMiddleware(false),
  RoleController.deleteRole
);

// Available Permissions Dictionary
roleRoutes.get(
  "/permissions",
  authMiddleware(),
  RoleController.getAvailablePermissions
);
