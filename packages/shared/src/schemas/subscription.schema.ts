import { z } from "zod";

// ══════════════════════════════════════════════
// SUBSCRIPTION SCHEMAS
// ══════════════════════════════════════════════

export const createPlanSchema = z.object({
  name: z.string().min(2).max(100),
  slug: z.string().min(2).max(50),
  type: z.enum(["B2B", "B2C"]),
  tier: z.enum(["FREE", "BASIC", "PRO", "ENTERPRISE"]),
  maxStudents: z.number().int().min(0).default(0),
  maxTeachers: z.number().int().min(0).default(0),
  maxMockTests: z.number().int().min(0).default(0),
  aiCredits: z.number().int().min(0).default(0),
  priceMonthly: z.number().min(0),
  priceYearly: z.number().min(0),
  currency: z.string().default("BDT"),
  features: z.array(z.string()).default([]),
});

export const updatePlanSchema = createPlanSchema.partial();

export const createSubscriptionSchema = z.object({
  planId: z.string().min(1),
  ownerType: z.enum(["ORGANIZATION", "INDIVIDUAL"]),
  organizationId: z.string().optional(),
  billingInterval: z.enum(["MONTHLY", "YEARLY"]),
  paymentProvider: z.string().optional(),
});

export const purchaseAddOnSchema = z.object({
  type: z.enum(["AI_CREDITS", "EXTRA_STUDENTS", "EXTRA_MOCK_TESTS"]),
  quantity: z.number().int().min(1),
});

export type CreatePlanInput = z.infer<typeof createPlanSchema>;
export type UpdatePlanInput = z.infer<typeof updatePlanSchema>;
export type CreateSubscriptionInput = z.infer<typeof createSubscriptionSchema>;
export type PurchaseAddOnInput = z.infer<typeof purchaseAddOnSchema>;
