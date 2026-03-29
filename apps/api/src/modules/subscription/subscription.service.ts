import { prisma } from "../../lib/prisma";
import { ApiError } from "../../utils/api-error";
import { CreateSubscriptionInput, PurchaseAddOnInput } from "@dream-ielts/shared";

interface SubscriptionAccess {
  hasAccess: boolean;
  reason?: string;
  subscription?: any;
  limits: {
    maxStudents: number;
    maxTeachers: number;
    maxMockTests: number;
    aiCredits: number;
  };
  usage: {
    studentsUsed: number;
    teachersUsed: number;
    mockTestsUsed: number;
    aiCreditsUsed: number;
  };
}

export class SubscriptionService {
  /**
   * Unified access check — works for both B2B and B2C
   */
  async getUserAccess(userId: string): Promise<SubscriptionAccess> {
    // 1. Check if user belongs to an organization
    const membership = await prisma.membership.findFirst({
      where: { userId, status: "ACTIVE" },
    });

    let subscription: any;

    if (membership) {
      // B2B: Get organization's subscription
      subscription = await prisma.subscription.findUnique({
        where: { organizationId: membership.organizationId },
        include: { plan: true, addOns: true },
      });
    } else {
      // B2C: Get individual subscription
      subscription = await prisma.subscription.findUnique({
        where: { userId },
        include: { plan: true, addOns: true },
      });
    }

    const freeLimits = {
      maxStudents: 0,
      maxTeachers: 0,
      maxMockTests: 3,
      aiCredits: 0,
    };

    if (!subscription || subscription.status !== "ACTIVE") {
      return {
        hasAccess: false,
        reason: "No active subscription",
        limits: freeLimits,
        usage: { studentsUsed: 0, teachersUsed: 0, mockTestsUsed: 0, aiCreditsUsed: 0 },
      };
    }

    if (new Date() > subscription.currentPeriodEnd) {
      return {
        hasAccess: false,
        reason: "Subscription expired",
        limits: freeLimits,
        usage: { studentsUsed: 0, teachersUsed: 0, mockTestsUsed: 0, aiCreditsUsed: 0 },
      };
    }

    const addOnCredits = this.getAddOnCredits(subscription.addOns);

    return {
      hasAccess: true,
      subscription,
      limits: {
        maxStudents: subscription.maxStudents,
        maxTeachers: subscription.maxTeachers,
        maxMockTests: subscription.maxMockTests,
        aiCredits: subscription.aiCredits + addOnCredits,
      },
      usage: {
        studentsUsed: subscription.studentsUsed,
        teachersUsed: subscription.teachersUsed,
        mockTestsUsed: subscription.mockTestsUsed,
        aiCreditsUsed: subscription.aiCreditsUsed,
      },
    };
  }

  /**
   * Check if a specific action is within quota
   */
  async canPerformAction(
    userId: string,
    action: "mockTest" | "aiWriting" | "aiSpeaking" | "addStudent" | "addTeacher"
  ): Promise<{ allowed: boolean; reason?: string }> {
    const access = await this.getUserAccess(userId);

    if (!access.hasAccess) {
      return { allowed: false, reason: access.reason };
    }

    const { limits, usage } = access;

    switch (action) {
      case "mockTest":
        if (usage.mockTestsUsed >= limits.maxMockTests) {
          return { allowed: false, reason: "Mock test limit reached" };
        }
        break;
      case "aiWriting":
        if (usage.aiCreditsUsed + 1 > limits.aiCredits) {
          return { allowed: false, reason: "AI credit limit reached (writing = 1 credit)" };
        }
        break;
      case "aiSpeaking":
        if (usage.aiCreditsUsed + 2 > limits.aiCredits) {
          return { allowed: false, reason: "AI credit limit reached (speaking = 2 credits)" };
        }
        break;
      case "addStudent":
        if (usage.studentsUsed >= limits.maxStudents) {
          return { allowed: false, reason: "Student limit reached" };
        }
        break;
      case "addTeacher":
        if (usage.teachersUsed >= limits.maxTeachers) {
          return { allowed: false, reason: "Teacher limit reached" };
        }
        break;
    }

    return { allowed: true };
  }

  /**
   * Consume credits after action completes
   */
  async consumeCredits(
    subscriptionId: string,
    action: "MOCK_TEST" | "AI_WRITING_EVAL" | "AI_SPEAKING_EVAL" | "STUDENT_ADDED",
    credits: number,
    metadata?: Record<string, any>
  ): Promise<void> {
    await prisma.$transaction([
      prisma.subscription.update({
        where: { id: subscriptionId },
        data: {
          ...(action === "MOCK_TEST" && { mockTestsUsed: { increment: 1 } }),
          ...(action === "AI_WRITING_EVAL" && { aiCreditsUsed: { increment: 1 } }),
          ...(action === "AI_SPEAKING_EVAL" && { aiCreditsUsed: { increment: 2 } }),
          ...(action === "STUDENT_ADDED" && { studentsUsed: { increment: 1 } }),
        },
      }),
      prisma.usageLog.create({
        data: {
          subscriptionId,
          action,
          credits,
          metadata: metadata ?? undefined,
        },
      }),
    ]);
  }

  /**
   * Create a subscription
   */
  async create(data: CreateSubscriptionInput, userId: string) {
    const plan = await prisma.plan.findUnique({ where: { id: data.planId } });
    if (!plan || !plan.isActive) {
      throw ApiError.notFound("Plan not found or inactive");
    }

    const now = new Date();
    const endDate = new Date(now);
    if (data.billingInterval === "MONTHLY") {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    return prisma.subscription.create({
      data: {
        ownerType: data.ownerType as any,
        organizationId: data.ownerType === "ORGANIZATION" ? data.organizationId : null,
        userId: data.ownerType === "INDIVIDUAL" ? userId : null,
        planId: data.planId,
        maxStudents: plan.maxStudents,
        maxTeachers: plan.maxTeachers,
        maxMockTests: plan.maxMockTests,
        aiCredits: plan.aiCredits,
        billingInterval: data.billingInterval as any,
        currentPeriodStart: now,
        currentPeriodEnd: endDate,
        paymentProvider: data.paymentProvider,
      },
      include: { plan: true },
    });
  }

  /**
   * Get current subscription for a user
   */
  async getCurrentSubscription(userId: string) {
    const membership = await prisma.membership.findFirst({
      where: { userId, status: "ACTIVE" },
    });

    if (membership) {
      return prisma.subscription.findUnique({
        where: { organizationId: membership.organizationId },
        include: { plan: true, addOns: true },
      });
    }

    return prisma.subscription.findUnique({
      where: { userId },
      include: { plan: true, addOns: true },
    });
  }

  /**
   * Purchase add-on
   */
  async purchaseAddOn(subscriptionId: string, data: PurchaseAddOnInput) {
    const subscription = await prisma.subscription.findUnique({
      where: { id: subscriptionId },
    });

    if (!subscription || subscription.status !== "ACTIVE") {
      throw ApiError.badRequest("No active subscription found");
    }

    // Price calculation (simplified — would come from a pricing service in production)
    const prices: Record<string, number> = {
      AI_CREDITS: 5,
      EXTRA_STUDENTS: 100,
      EXTRA_MOCK_TESTS: 50,
    };

    const pricePerUnit = prices[data.type] || 0;
    const totalPrice = pricePerUnit * data.quantity;

    return prisma.addOn.create({
      data: {
        subscriptionId,
        type: data.type as any,
        quantity: data.quantity,
        price: totalPrice,
        expiresAt: subscription.currentPeriodEnd,
      },
    });
  }

  /**
   * List plans
   */
  async listPlans(type?: string) {
    return prisma.plan.findMany({
      where: {
        isActive: true,
        ...(type && { type: type as any }),
      },
      orderBy: { priceMonthly: "asc" },
    });
  }

  /**
   * Get usage stats
   */
  async getUsageStats(subscriptionId: string) {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const usageLogs = await prisma.usageLog.groupBy({
      by: ["action"],
      where: {
        subscriptionId,
        createdAt: { gte: thirtyDaysAgo },
      },
      _sum: { credits: true },
      _count: true,
    });

    return usageLogs;
  }

  private getAddOnCredits(addOns: any[]): number {
    return addOns
      .filter(
        (a: any) =>
          a.type === "AI_CREDITS" &&
          (!a.expiresAt || a.expiresAt > new Date())
      )
      .reduce((sum: number, a: any) => sum + (a.quantity - a.consumed), 0);
  }
}
