import { Router } from "express";
import { SubscriptionController } from "./subscription.controller";
import { authMiddleware } from "../../middleware/auth.middleware";
import { tenantMiddleware } from "../../middleware/tenant.middleware";
import { rbacMiddleware } from "../../middleware/rbac.middleware";
import { PERMISSIONS } from "@dream-ielts/shared";
import { validate } from "../../middleware/validate.middleware";
import { createSubscriptionSchema, purchaseAddOnSchema } from "@dream-ielts/shared";

const router = Router();
const controller = new SubscriptionController();

// Public: list plans
router.get("/plans", controller.listPlans.bind(controller));

// Protected routes
router.use(authMiddleware());
router.use(tenantMiddleware());

router.get(
  "/current",
  controller.getCurrentSubscription.bind(controller)
);

router.post(
  "/",
  rbacMiddleware([PERMISSIONS.ORG_BILLING]),
  validate(createSubscriptionSchema),
  controller.create.bind(controller)
);

router.get(
  "/usage",
  controller.getUsage.bind(controller)
);

router.post(
  "/add-ons",
  rbacMiddleware([PERMISSIONS.ORG_BILLING]),
  validate(purchaseAddOnSchema),
  controller.purchaseAddOn.bind(controller)
);

export const subscriptionRoutes = router;
