import { Request, Response, NextFunction } from "express";
import { SubscriptionService } from "./subscription.service";
import { ApiResponse } from "../../utils/api-response";

const subService = new SubscriptionService();

export class SubscriptionController {
  async listPlans(req: Request, res: Response, next: NextFunction) {
    try {
      const type = req.query.type as string;
      const plans = await subService.listPlans(type);
      ApiResponse.success(res, plans);
    } catch (error) {
      next(error);
    }
  }

  async getCurrentSubscription(req: Request, res: Response, next: NextFunction) {
    try {
      const subscription = await subService.getCurrentSubscription(req.user!.id);
      ApiResponse.success(res, subscription);
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const subscription = await subService.create(req.body, req.user!.id);
      ApiResponse.created(res, subscription, "Subscription created");
    } catch (error) {
      next(error);
    }
  }

  async getUsage(req: Request, res: Response, next: NextFunction) {
    try {
      const access = await subService.getUserAccess(req.user!.id);
      ApiResponse.success(res, access);
    } catch (error) {
      next(error);
    }
  }

  async purchaseAddOn(req: Request, res: Response, next: NextFunction) {
    try {
      const subscription = await subService.getCurrentSubscription(req.user!.id);
      if (!subscription) {
        return ApiResponse.success(res, null, "No active subscription");
      }
      const addOn = await subService.purchaseAddOn(subscription.id, req.body);
      ApiResponse.created(res, addOn, "Add-on purchased");
    } catch (error) {
      next(error);
    }
  }
}
