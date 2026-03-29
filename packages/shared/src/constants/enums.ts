// ══════════════════════════════════════════════
// ROLE & PERMISSIONS SYSTEM
// ══════════════════════════════════════════════

export const PERMISSIONS = {
  // Global (Platform-wide) only
  PLATFORM_MANAGE: "platform:manage",
  PLANS_MANAGE: "plans:manage",

  // Organization Level
  ORG_VIEW: "org:view",
  ORG_MANAGE: "org:manage",
  ORG_BILLING: "org:billing",

  // Members
  MEMBERS_VIEW: "members:view",
  MEMBERS_MANAGE: "members:manage", // Invite, Add, Remove, Change Role
  ROLES_MANAGE: "roles:manage",

  // Exams & Questions
  EXAMS_VIEW: "exams:view",
  EXAMS_CREATE: "exams:create",
  EXAMS_EDIT: "exams:edit",
  EXAMS_DELETE: "exams:delete",
  EXAMS_PUBLISH: "exams:publish",
  EXAMS_TAKE: "exams:take", // Used for students

  QUESTIONS_VIEW: "questions:view",
  QUESTIONS_MANAGE: "questions:manage",

  // Evaluations
  EVALUATIONS_VIEW: "evaluations:view",
  EVALUATIONS_SCORE: "evaluations:score",

  // Reports
  REPORTS_VIEW: "reports:view",
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

export const SYSTEM_ROLES = {
  SUPER_ADMIN: "Super Admin",
  PLATFORM_STUDENT: "Platform Student", // Individual learner B2C
  ORG_ADMIN: "Admin",
  ORG_TEACHER: "Teacher",
  ORG_STUDENT: "Student",
} as const;

// ══════════════════════════════════════════════
// ENUMS
// ══════════════════════════════════════════════

export enum UserStatus {
  ACTIVE = "ACTIVE",
  SUSPENDED = "SUSPENDED",
  DEACTIVATED = "DEACTIVATED",
}

export enum OrgStatus {
  ACTIVE = "ACTIVE",
  SUSPENDED = "SUSPENDED",
  DEACTIVATED = "DEACTIVATED",
}

export enum MemberStatus {
  ACTIVE = "ACTIVE",
  SUSPENDED = "SUSPENDED",
  REMOVED = "REMOVED",
}

export enum InviteStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  EXPIRED = "EXPIRED",
  REVOKED = "REVOKED",
}

export enum OwnerType {
  ORGANIZATION = "ORGANIZATION",
  INDIVIDUAL = "INDIVIDUAL",
}

export enum PlanType {
  B2B = "B2B",
  B2C = "B2C",
}

export enum PlanTier {
  FREE = "FREE",
  BASIC = "BASIC",
  PRO = "PRO",
  ENTERPRISE = "ENTERPRISE",
}

export enum BillingInterval {
  MONTHLY = "MONTHLY",
  YEARLY = "YEARLY",
}

export enum SubStatus {
  ACTIVE = "ACTIVE",
  PAST_DUE = "PAST_DUE",
  CANCELLED = "CANCELLED",
  EXPIRED = "EXPIRED",
  TRIAL = "TRIAL",
}

export enum AddOnType {
  AI_CREDITS = "AI_CREDITS",
  EXTRA_STUDENTS = "EXTRA_STUDENTS",
  EXTRA_MOCK_TESTS = "EXTRA_MOCK_TESTS",
}

export enum UsageAction {
  MOCK_TEST = "MOCK_TEST",
  AI_WRITING_EVAL = "AI_WRITING_EVAL",
  AI_SPEAKING_EVAL = "AI_SPEAKING_EVAL",
  STUDENT_ADDED = "STUDENT_ADDED",
}

export enum PaymentStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
  REFUNDED = "REFUNDED",
}

export enum PaymentType {
  SUBSCRIPTION = "SUBSCRIPTION",
  ADDON = "ADDON",
  REFUND = "REFUND",
}

// ══════════════════════════════════════════════
// EXAM ENUMS
// ══════════════════════════════════════════════

export enum ExamSection {
  LISTENING = "listening",
  READING = "reading",
  WRITING = "writing",
  SPEAKING = "speaking",
}

export enum ExamStatus {
  DRAFT = "draft",
  PUBLISHED = "published",
  ARCHIVED = "archived",
}

export enum SessionStatus {
  NOT_STARTED = "not_started",
  IN_PROGRESS = "in_progress",
  PAUSED = "paused",
  SUBMITTED = "submitted",
  AUTO_SUBMITTED = "auto_submitted",
  EVALUATING = "evaluating",
  COMPLETED = "completed",
  ABANDONED = "abandoned",
}

export enum QuestionStatus {
  DRAFT = "draft",
  REVIEW = "review",
  PUBLISHED = "published",
  ARCHIVED = "archived",
}

export enum EvaluationType {
  AUTO = "auto",
  MANUAL = "manual",
  AI = "ai",
}

export enum ReviewStatus {
  PENDING = "pending",
  IN_REVIEW = "in_review",
  COMPLETED = "completed",
  DISPUTED = "disputed",
}

// ══════════════════════════════════════════════
// QUESTION TYPES
// ══════════════════════════════════════════════

export const LISTENING_QUESTION_TYPES = [
  "fill_blank",
  "multiple_choice",
  "matching",
  "map_label",
  "short_answer",
  "flowchart",
] as const;

export const READING_QUESTION_TYPES = [
  "multiple_choice",
  "true_false_not_given",
  "yes_no_not_given",
  "matching_heading",
  "matching_info",
  "matching_feature",
  "matching_sentence_end",
  "fill_blank",
  "summary_completion",
  "diagram_label",
  "short_answer",
] as const;

export const WRITING_QUESTION_TYPES = [
  "essay",
  "letter",
  "graph_description",
] as const;

export const SPEAKING_QUESTION_TYPES = [
  "interview",
  "cue_card",
  "discussion",
] as const;

export type ListeningQuestionType = (typeof LISTENING_QUESTION_TYPES)[number];
export type ReadingQuestionType = (typeof READING_QUESTION_TYPES)[number];
export type WritingQuestionType = (typeof WRITING_QUESTION_TYPES)[number];
export type SpeakingQuestionType = (typeof SPEAKING_QUESTION_TYPES)[number];
