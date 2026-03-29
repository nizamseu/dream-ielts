import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/api-error";
import { SubscriptionService } from "../modules/subscription/subscription.service";

const subscriptionService = new SubscriptionService();

type Feature = "mockTests" | "aiWriting" | "aiSpeaking" | "students" | "teachers";

const ACTION_MAP: Record<Feature, string> = {
  mockTests: "mockTest",
  aiWriting: "aiWriting",
  aiSpeaking: "aiSpeaking",
  students: "addStudent",
  teachers: "addTeacher",
};

/**
 * Check subscription quota before allowing action.
 */
export function subscriptionMiddleware(feature: Feature) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const user = req.user;
      if (!user) {
        throw ApiError.unauthorized();
      }

      // Super admin bypass
      if (user.globalRole === "SUPER_ADMIN") {
        return next();
      }

      const action = ACTION_MAP[feature];
      if (!action) return next();

      const result = await subscriptionService.canPerformAction(user.id, action as any);

      if (!result.allowed) {
        throw ApiError.quotaExceeded(result.reason || "Subscription limit reached", {
          feature,
        });
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
