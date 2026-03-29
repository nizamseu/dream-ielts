import { Router } from "express";
import { OrganizationController } from "./organization.controller";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { rbacMiddleware } from "../../middleware/rbac.middleware";
import { validate } from "../../middleware/validate.middleware";
import { PERMISSIONS } from "@dream-ielts/shared";
import {
  createOrganizationSchema,
  updateOrganizationSchema,
  addMemberSchema,
  updateMemberSchema,
  inviteMemberSchema,
} from "@dream-ielts/shared";

const router = Router();
const controller = new OrganizationController();

// All routes require auth
router.use(authMiddleware());
router.use(tenantMiddleware(false)); // Don't enforce for base ops

// Organization CRUD
router.post(
  "/",
  rbacMiddleware([PERMISSIONS.PLATFORM_MANAGE]),
  validate(createOrganizationSchema),
  controller.create.bind(controller)
);

router.get(
  "/",
  rbacMiddleware([PERMISSIONS.PLATFORM_MANAGE]),
  controller.list.bind(controller)
);

router.get(
  "/:id",
  rbacMiddleware([PERMISSIONS.ORG_VIEW]),
  controller.getById.bind(controller)
);

router.patch(
  "/:id",
  rbacMiddleware([PERMISSIONS.ORG_MANAGE]),
  validate(updateOrganizationSchema),
  controller.update.bind(controller)
);

router.delete(
  "/:id",
  rbacMiddleware([PERMISSIONS.PLATFORM_MANAGE]),
  controller.delete.bind(controller)
);

// Members
router.get(
  "/:id/members",
  rbacMiddleware([PERMISSIONS.MEMBERS_VIEW]),
  controller.listMembers.bind(controller)
);

router.post(
  "/:id/members",
  rbacMiddleware([PERMISSIONS.MEMBERS_MANAGE]),
  validate(addMemberSchema),
  controller.addMember.bind(controller)
);

router.patch(
  "/:id/members/:memberId",
  rbacMiddleware([PERMISSIONS.MEMBERS_MANAGE]),
  validate(updateMemberSchema),
  controller.updateMember.bind(controller)
);

router.delete(
  "/:id/members/:memberId",
  rbacMiddleware([PERMISSIONS.MEMBERS_MANAGE]),
  controller.removeMember.bind(controller)
);

// Invitations
router.post(
  "/:id/invitations",
  rbacMiddleware([PERMISSIONS.MEMBERS_MANAGE]),
  validate(inviteMemberSchema),
  controller.sendInvitation.bind(controller)
);

router.get(
  "/:id/invitations",
  rbacMiddleware([PERMISSIONS.MEMBERS_VIEW]),
  controller.listInvitations.bind(controller)
);

// Accept invitation (any authenticated user)
router.post(
  "/invitations/:token/accept",
  controller.acceptInvitation.bind(controller)
);

export const organizationRoutes = router;
