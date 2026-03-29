import { Request, Response } from "express";
import { prisma } from "../../lib/prisma";
import { PERMISSIONS } from "@dream-ielts/shared";
import { ApiError } from "../../utils/api-error";
import { createRoleSchema, updateRoleSchema } from "@dream-ielts/shared";

export class RoleController {
  // Get all roles (platform wide if Super Admin, OR org-specific + system roles if Org Admin)
  static async getRoles(req: Request, res: Response) {
    const isSuperAdmin = req.user?.globalRole?.permissions.includes(PERMISSIONS.PLATFORM_MANAGE);
    const orgId = req.organizationId;

    let roles;
    if (isSuperAdmin && !orgId) {
      // Platform manage getting all global/system roles
      roles = await prisma.role.findMany({
        where: { organizationId: null },
      });
    } else if (orgId) {
      // Organization getting its own roles + system-level template roles
      roles = await prisma.role.findMany({
        where: {
          OR: [
             { organizationId: orgId },
             { organizationId: null, isSystem: true }
          ]
        },
      });
    } else {
       roles = [];
    }

    res.json({ success: true, data: roles });
  }

  static async createRole(req: Request, res: Response) {
    const data = createRoleSchema.parse(req.body);
    const orgId = req.organizationId;

    // Validate that all permissions pass muster
    const validPerms = Object.values(PERMISSIONS);
    for (const p of data.permissions) {
      if (!validPerms.includes(p as any)) {
         throw ApiError.badRequest(`Invalid permission provided: ${p}`);
      }
    }

    const role = await prisma.role.create({
      data: {
        ...data,
        isSystem: false, // Custom created roles are never system
        organizationId: orgId || null,
      },
    });

    res.status(201).json({ success: true, data: role });
  }

  static async updateRole(req: Request, res: Response) {
    const { id } = req.params;
    const data = updateRoleSchema.parse(req.body);
    const orgId = req.organizationId;

    const existingRole = await prisma.role.findUnique({ where: { id } });
    if (!existingRole) throw ApiError.notFound("Role not found");
    if (existingRole.isSystem) throw ApiError.forbidden("Cannot modify system roles");
    if (orgId && existingRole.organizationId !== orgId) {
      throw ApiError.forbidden("You do not own this role");
    }

    if (data.permissions) {
      const validPerms = Object.values(PERMISSIONS);
      for (const p of data.permissions) {
        if (!validPerms.includes(p as any)) {
           throw ApiError.badRequest(`Invalid permission provided: ${p}`);
        }
      }
    }

    const role = await prisma.role.update({
      where: { id },
      data,
    });

    res.json({ success: true, data: role });
  }

  static async deleteRole(req: Request, res: Response) {
    const { id } = req.params;
    const orgId = req.organizationId;

    const existingRole = await prisma.role.findUnique({ where: { id }, include: { _count: { select: { memberships: true, users: true } } } });
    if (!existingRole) throw ApiError.notFound("Role not found");
    if (existingRole.isSystem) throw ApiError.forbidden("Cannot delete system roles");
    if (orgId && existingRole.organizationId !== orgId) {
      throw ApiError.forbidden("You do not own this role");
    }

    if (existingRole._count.memberships > 0 || existingRole._count.users > 0) {
      throw ApiError.badRequest("Cannot delete a role that is actively assigned to users. Reassign them first.");
    }

    await prisma.role.delete({ where: { id } });

    res.json({ success: true, message: "Role deleted successfully" });
  }

  static async getAvailablePermissions(req: Request, res: Response) {
     res.json({ success: true, data: PERMISSIONS });
  }
}
