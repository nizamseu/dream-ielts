import { z } from "zod";

// ══════════════════════════════════════════════
// EXAM SCHEMAS
// ══════════════════════════════════════════════

export const createExamTemplateSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(2000).optional(),
  type: z.enum(["full_test", "listening", "reading", "writing", "speaking", "custom"]),
  sections: z
    .array(
      z.object({
        sectionType: z.enum(["listening", "reading", "writing", "speaking"]),
        title: z.string().optional(),
        order: z.number().int().min(0),
        duration: z.number().int().min(60), // At least 1 minute
        questionGroups: z
          .array(
            z.object({
              title: z.string().optional(),
              instruction: z.string().optional(),
              order: z.number().int().min(0),
              questions: z
                .array(
                  z.object({
                    questionId: z.string(),
                    order: z.number().int().min(0),
                  })
                )
                .default([]),
              sharedPassage: z.string().optional(),
              sharedAudioUrl: z.string().url().optional(),
              sharedImageUrl: z.string().url().optional(),
            })
          )
          .default([]),
      })
    )
    .min(1),
  settings: z
    .object({
      totalDuration: z.number().int().min(60).optional(),
      allowSectionNavigation: z.boolean().default(false),
      showTimer: z.boolean().default(true),
      shuffleQuestions: z.boolean().default(false),
      shuffleOptions: z.boolean().default(false),
      autoSubmitOnTimeout: z.boolean().default(true),
      maxAttempts: z.number().int().min(1).default(1),
      passingScore: z.number().min(0).max(9).optional(),
      showResultsImmediately: z.boolean().default(false),
      preventTabSwitch: z.boolean().default(true),
      requireFullScreen: z.boolean().default(false),
      maxTabSwitches: z.number().int().min(1).default(3),
    })
    .default({}),
  assignmentType: z.enum(["all", "specific", "group"]).default("all"),
  assignedUserIds: z.array(z.string()).default([]),
  availableFrom: z.string().datetime().optional(),
  availableUntil: z.string().datetime().optional(),
});

export const updateExamTemplateSchema = createExamTemplateSchema.partial();

export const startExamSessionSchema = z.object({
  examTemplateId: z.string().min(1),
});

export const saveAnswerSchema = z.object({
  questionId: z.string().min(1),
  sectionType: z.enum(["listening", "reading", "writing", "speaking"]),
  response: z.any(),
  timeSpent: z.number().int().min(0).optional(),
  isMarkedForReview: z.boolean().optional(),
});

export const submitExamSchema = z.object({
  sessionId: z.string().min(1),
});

export type CreateExamTemplateInput = z.infer<typeof createExamTemplateSchema>;
export type UpdateExamTemplateInput = z.infer<typeof updateExamTemplateSchema>;
export type StartExamSessionInput = z.infer<typeof startExamSessionSchema>;
export type SaveAnswerInput = z.infer<typeof saveAnswerSchema>;
