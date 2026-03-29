import { z } from "zod";

// ══════════════════════════════════════════════
// ORGANIZATION SCHEMAS
// ══════════════════════════════════════════════

export const createOrganizationSchema = z.object({
  name: z.string().min(2).max(200),
  slug: z
    .string()
    .min(2)
    .max(50)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  email: z.string().email(),
  phone: z.string().max(20).optional(),
  address: z.string().max(500).optional(),
  logo: z.string().url().optional(),
  domain: z.string().max(255).optional(),
});

export const updateOrganizationSchema = createOrganizationSchema.partial();

export const addMemberSchema = z.object({
  email: z.string().email(),
  roleId: z.string().min(1),
});

export const updateMemberSchema = z.object({
  roleId: z.string().min(1).optional(),
  status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
});

export const inviteMemberSchema = z.object({
  email: z.string().email(),
  roleId: z.string().min(1),
});

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type AddMemberInput = z.infer<typeof addMemberSchema>;
export type UpdateMemberInput = z.infer<typeof updateMemberSchema>;
export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
