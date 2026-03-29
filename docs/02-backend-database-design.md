# AGENT 2: BACKEND & DATABASE DESIGN — Dream IELTS

## 1. PostgreSQL Schema (Prisma)

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ══════════════════════════════════════════════
// AUTH & USERS (Better Auth managed + extended)
// ══════════════════════════════════════════════

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  emailVerified Boolean   @default(false)
  name          String
  image         String?
  phone         String?
  
  // Better Auth fields
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  // Platform-specific
  globalRole    GlobalRole @default(STUDENT)
  status        UserStatus @default(ACTIVE)
  lastLoginAt   DateTime?
  
  // Relations
  sessions      Session[]
  accounts      Account[]
  memberships   Membership[]
  subscription  Subscription? @relation("IndividualSubscription")
  payments      Payment[]
  
  @@map("users")
}

model Session {
  id           String   @id @default(cuid())
  expiresAt    DateTime
  token        String   @unique
  ipAddress    String?
  userAgent    String?
  userId       String
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  
  @@index([userId])
  @@map("sessions")
}

model Account {
  id                String   @id @default(cuid())
  accountId         String
  providerId        String
  userId            String
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  accessToken       String?
  refreshToken      String?
  idToken           String?
  accessTokenExpiresAt  DateTime?
  refreshTokenExpiresAt DateTime?
  scope             String?
  password          String?  // Hashed, for email/password provider
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  @@index([userId])
  @@map("accounts")
}

model Verification {
  id         String   @id @default(cuid())
  identifier String
  value      String
  expiresAt  DateTime
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  
  @@map("verifications")
}

// ══════════════════════════════════════════════
// ORGANIZATIONS (MULTI-TENANT)
// ══════════════════════════════════════════════

model Organization {
  id            String   @id @default(cuid())
  name          String
  slug          String   @unique
  logo          String?
  domain        String?  @unique  // Optional custom domain
  email         String
  phone         String?
  address       String?
  
  status        OrgStatus @default(ACTIVE)
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  // Relations
  memberships   Membership[]
  subscription  Subscription? @relation("OrgSubscription")
  payments      Payment[]
  invitations   Invitation[]
  
  @@map("organizations")
}

model Membership {
  id              String   @id @default(cuid())
  userId          String
  organizationId  String
  role            OrgRole  @default(STUDENT)
  status          MemberStatus @default(ACTIVE)
  
  joinedAt        DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  user            User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  organization    Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  
  @@unique([userId, organizationId])
  @@index([organizationId, role])
  @@index([userId])
  @@map("memberships")
}

model Invitation {
  id              String   @id @default(cuid())
  email           String
  organizationId  String
  role            OrgRole  @default(STUDENT)
  token           String   @unique @default(cuid())
  status          InviteStatus @default(PENDING)
  expiresAt       DateTime
  
  createdAt       DateTime @default(now())
  
  organization    Organization @relation(fields: [organizationId], references: [id], onDelete: Cascade)
  
  @@index([email, organizationId])
  @@index([token])
  @@map("invitations")
}

// ══════════════════════════════════════════════
// UNIFIED SUBSCRIPTION SYSTEM
// ══════════════════════════════════════════════

model Plan {
  id              String    @id @default(cuid())
  name            String
  slug            String    @unique
  type            PlanType              // B2B or B2C
  tier            PlanTier              // free, basic, pro, enterprise
  
  // Limits
  maxStudents     Int       @default(0)
  maxTeachers     Int       @default(0)
  maxMockTests    Int       @default(0)
  aiCredits       Int       @default(0)
  
  // Pricing
  priceMonthly    Decimal   @db.Decimal(10, 2)
  priceYearly     Decimal   @db.Decimal(10, 2)
  currency        String    @default("BDT")
  
  // Features (JSON for flexibility)
  features        Json      @default("[]")
  
  isActive        Boolean   @default(true)
  
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  subscriptions   Subscription[]
  
  @@map("plans")
}

model Subscription {
  id              String   @id @default(cuid())
  
  // Owner: ONE of these is set, the other is null
  ownerType       OwnerType             // ORGANIZATION or INDIVIDUAL
  organizationId  String?  @unique
  userId          String?  @unique
  
  // Plan reference
  planId          String
  plan            Plan     @relation(fields: [planId], references: [id])
  
  // Limits (snapshot from plan, can be overridden)
  maxStudents     Int      @default(0)
  maxTeachers     Int      @default(0)
  maxMockTests    Int      @default(0)
  aiCredits       Int      @default(0)
  
  // Usage counters (denormalized for fast reads)
  studentsUsed    Int      @default(0)
  teachersUsed    Int      @default(0)
  mockTestsUsed   Int      @default(0)
  aiCreditsUsed   Int      @default(0)
  
  // Billing
  billingInterval BillingInterval       // monthly, yearly
  currentPeriodStart DateTime
  currentPeriodEnd   DateTime
  
  status          SubStatus @default(ACTIVE)
  cancelledAt     DateTime?
  
  // Payment provider
  paymentProvider String?              // sslcommerz, stripe
  externalSubId   String?              // Provider's subscription ID
  
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  // Relations
  organization    Organization? @relation("OrgSubscription", fields: [organizationId], references: [id])
  user            User?         @relation("IndividualSubscription", fields: [userId], references: [id])
  addOns          AddOn[]
  payments        Payment[]
  usageLogs       UsageLog[]
  
  @@index([status])
  @@index([currentPeriodEnd])
  @@map("subscriptions")
}

model AddOn {
  id              String   @id @default(cuid())
  subscriptionId  String
  type            AddOnType             // AI_CREDITS, EXTRA_STUDENTS, EXTRA_TESTS
  quantity        Int
  price           Decimal  @db.Decimal(10, 2)
  currency        String   @default("BDT")
  
  purchasedAt     DateTime @default(now())
  expiresAt       DateTime?
  consumed        Int      @default(0)
  
  subscription    Subscription @relation(fields: [subscriptionId], references: [id])
  
  @@index([subscriptionId, type])
  @@map("add_ons")
}

model UsageLog {
  id              String   @id @default(cuid())
  subscriptionId  String
  action          UsageAction           // MOCK_TEST, AI_WRITING_EVAL, AI_SPEAKING_EVAL
  credits         Int                   // Credits consumed
  metadata        Json?                 // Additional context
  
  createdAt       DateTime @default(now())
  
  subscription    Subscription @relation(fields: [subscriptionId], references: [id])
  
  @@index([subscriptionId, createdAt])
  @@index([action, createdAt])
  @@map("usage_logs")
}

// ══════════════════════════════════════════════
// PAYMENTS
// ══════════════════════════════════════════════

model Payment {
  id              String    @id @default(cuid())
  
  // Payer
  userId          String?
  organizationId  String?
  subscriptionId  String?
  
  // Amount
  amount          Decimal   @db.Decimal(10, 2)
  currency        String    @default("BDT")
  
  // Provider
  provider        String                // sslcommerz, stripe, manual
  externalId      String?               // Provider's payment/transaction ID
  
  // Status
  status          PaymentStatus @default(PENDING)
  
  // Type
  type            PaymentType           // SUBSCRIPTION, ADDON, REFUND
  
  // Metadata
  metadata        Json?
  failureReason   String?
  
  paidAt          DateTime?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  // Relations
  user            User?         @relation(fields: [userId], references: [id])
  organization    Organization? @relation(fields: [organizationId], references: [id])
  subscription    Subscription? @relation(fields: [subscriptionId], references: [id])
  
  @@index([userId])
  @@index([organizationId])
  @@index([subscriptionId])
  @@index([status, createdAt])
  @@index([externalId])
  @@map("payments")
}

// ══════════════════════════════════════════════
// ENUMS
// ══════════════════════════════════════════════

enum GlobalRole {
  SUPER_ADMIN
  STUDENT
}

enum OrgRole {
  ADMIN
  TEACHER
  STUDENT
}

enum UserStatus {
  ACTIVE
  SUSPENDED
  DEACTIVATED
}

enum OrgStatus {
  ACTIVE
  SUSPENDED
  DEACTIVATED
}

enum MemberStatus {
  ACTIVE
  SUSPENDED
  REMOVED
}

enum InviteStatus {
  PENDING
  ACCEPTED
  EXPIRED
  REVOKED
}

enum OwnerType {
  ORGANIZATION
  INDIVIDUAL
}

enum PlanType {
  B2B
  B2C
}

enum PlanTier {
  FREE
  BASIC
  PRO
  ENTERPRISE
}

enum BillingInterval {
  MONTHLY
  YEARLY
}

enum SubStatus {
  ACTIVE
  PAST_DUE
  CANCELLED
  EXPIRED
  TRIAL
}

enum AddOnType {
  AI_CREDITS
  EXTRA_STUDENTS
  EXTRA_MOCK_TESTS
}

enum UsageAction {
  MOCK_TEST
  AI_WRITING_EVAL
  AI_SPEAKING_EVAL
  STUDENT_ADDED
}

enum PaymentStatus {
  PENDING
  COMPLETED
  FAILED
  REFUNDED
}

enum PaymentType {
  SUBSCRIPTION
  ADDON
  REFUND
}
```

---

## 2. MongoDB Collections (Mongoose Schemas)

### 2.1 Question Collection

```typescript
// models/question.model.ts
import { Schema, model, Types } from "mongoose";

// ── Base Question Schema ──

const questionSchema = new Schema(
  {
    // Identity
    code: { type: String, required: true, unique: true }, // e.g. "L-MC-001"
    organizationId: { type: String, default: null },      // null = platform-wide
    createdBy: { type: String, required: true },          // userId

    // Classification
    section: {
      type: String,
      enum: ["listening", "reading", "writing", "speaking"],
      required: true,
    },
    questionType: {
      type: String,
      required: true,
      // Validated per section in application layer
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      default: "medium",
    },
    tags: [{ type: String }],

    // Content — flexible structure per questionType
    content: {
      // Shared
      instruction: { type: String, required: true },
      
      // Listening
      audioUrl: { type: String },
      audioTranscript: { type: String },
      
      // Reading
      passage: { type: String },
      passageTitle: { type: String },
      
      // Writing
      prompt: { type: String },
      taskType: { type: String }, // task1, task2
      graphImageUrl: { type: String },
      
      // Speaking
      speakingPrompt: { type: String },
      preparationTime: { type: Number }, // seconds
      speakingTime: { type: Number },    // seconds
      followUpQuestions: [{ type: String }],
    },

    // Question items (for multi-part questions)
    items: [
      {
        id: { type: String, required: true },
        questionText: { type: String },
        
        // For multiple choice
        options: [
          {
            label: { type: String },
            value: { type: String },
            imageUrl: { type: String },
          },
        ],
        
        // For matching
        matchingPairs: {
          left: [{ id: String, text: String }],
          right: [{ id: String, text: String }],
        },
        
        // For fill in blank
        blankPosition: { type: Number },
        maxWords: { type: Number },
        
        // For map/diagram labeling
        imageUrl: { type: String },
        labelPositions: [
          {
            id: { type: String },
            x: { type: Number },
            y: { type: Number },
            label: { type: String },
          },
        ],
        
        // For flowchart
        flowchartData: { type: Schema.Types.Mixed },
        
        // Correct answer (never sent to client during exam)
        correctAnswer: { type: Schema.Types.Mixed, required: true },
        
        // Scoring
        points: { type: Number, default: 1 },
        
        // Answer validation rules
        acceptableAnswers: [{ type: String }], // Alternative correct answers
        caseSensitive: { type: Boolean, default: false },
      },
    ],

    // Metadata
    estimatedTime: { type: Number },     // seconds
    totalPoints: { type: Number },
    status: {
      type: String,
      enum: ["draft", "review", "published", "archived"],
      default: "draft",
    },
    
    // Media references
    mediaAssets: [
      {
        type: { type: String, enum: ["audio", "image", "video"] },
        url: { type: String },
        publicId: { type: String }, // Cloudinary/S3 reference
        duration: { type: Number }, // For audio/video
      },
    ],
  },
  {
    timestamps: true,
    collection: "questions",
  }
);

// Indexes
questionSchema.index({ section: 1, questionType: 1, difficulty: 1 });
questionSchema.index({ organizationId: 1, section: 1 });
questionSchema.index({ status: 1 });
questionSchema.index({ tags: 1 });
questionSchema.index({ code: 1 }, { unique: true });

export const Question = model("Question", questionSchema);
```

### 2.2 Exam Template Collection

```typescript
// models/exam-template.model.ts

const examTemplateSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    organizationId: { type: String, default: null },
    createdBy: { type: String, required: true },

    // Exam structure
    type: {
      type: String,
      enum: ["full_test", "listening", "reading", "writing", "speaking", "custom"],
      required: true,
    },

    sections: [
      {
        sectionType: {
          type: String,
          enum: ["listening", "reading", "writing", "speaking"],
          required: true,
        },
        title: { type: String },
        order: { type: Number, required: true },
        
        // Time allocation
        duration: { type: Number, required: true }, // seconds
        
        // Question groups within section
        questionGroups: [
          {
            title: { type: String },
            instruction: { type: String },
            order: { type: Number },
            
            // Question references
            questions: [
              {
                questionId: { type: Types.ObjectId, ref: "Question" },
                order: { type: Number },
              },
            ],
            
            // Group-level shared content
            sharedPassage: { type: String },
            sharedAudioUrl: { type: String },
            sharedImageUrl: { type: String },
          },
        ],
      },
    ],

    // Settings
    settings: {
      totalDuration: { type: Number },        // Total exam time in seconds
      allowSectionNavigation: { type: Boolean, default: false },
      showTimer: { type: Boolean, default: true },
      shuffleQuestions: { type: Boolean, default: false },
      shuffleOptions: { type: Boolean, default: false },
      autoSubmitOnTimeout: { type: Boolean, default: true },
      maxAttempts: { type: Number, default: 1 },
      passingScore: { type: Number },         // Band score (e.g., 6.5)
      showResultsImmediately: { type: Boolean, default: false },
      
      // Anti-cheating
      preventTabSwitch: { type: Boolean, default: true },
      requireFullScreen: { type: Boolean, default: false },
      maxTabSwitches: { type: Number, default: 3 },
    },

    // Assignment
    assignmentType: {
      type: String,
      enum: ["all", "specific", "group"],
      default: "all",
    },
    assignedUserIds: [{ type: String }],
    
    // Scheduling
    availableFrom: { type: Date },
    availableUntil: { type: Date },
    
    // Status
    status: {
      type: String,
      enum: ["draft", "published", "archived"],
      default: "draft",
    },
    
    // Stats (denormalized)
    stats: {
      totalAttempts: { type: Number, default: 0 },
      avgBandScore: { type: Number, default: 0 },
      completionRate: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
    collection: "exam_templates",
  }
);

examTemplateSchema.index({ organizationId: 1, status: 1 });
examTemplateSchema.index({ type: 1, status: 1 });
examTemplateSchema.index({ availableFrom: 1, availableUntil: 1 });
examTemplateSchema.index({ assignedUserIds: 1 });

export const ExamTemplate = model("ExamTemplate", examTemplateSchema);
```

### 2.3 Exam Session Collection

```typescript
// models/exam-session.model.ts

const examSessionSchema = new Schema(
  {
    // References
    examTemplateId: { type: Types.ObjectId, ref: "ExamTemplate", required: true },
    userId: { type: String, required: true },
    organizationId: { type: String, default: null },

    // State
    status: {
      type: String,
      enum: [
        "not_started",
        "in_progress",
        "paused",
        "submitted",
        "auto_submitted",
        "evaluating",
        "completed",
        "abandoned",
      ],
      default: "not_started",
    },

    // Timing
    startedAt: { type: Date },
    submittedAt: { type: Date },
    completedAt: { type: Date },
    
    // Server-authoritative timer
    timer: {
      totalDuration: { type: Number },          // Total seconds allocated
      elapsedSeconds: { type: Number, default: 0 },
      lastSyncAt: { type: Date },
      sectionTimers: [
        {
          sectionType: { type: String },
          sectionOrder: { type: Number },
          duration: { type: Number },
          elapsedSeconds: { type: Number, default: 0 },
          startedAt: { type: Date },
          completedAt: { type: Date },
          isLocked: { type: Boolean, default: false },
        },
      ],
    },

    // Current position
    currentSection: { type: Number, default: 0 },
    currentQuestion: { type: Number, default: 0 },

    // Answers (embedded for fast access)
    answers: [
      {
        questionId: { type: Types.ObjectId, ref: "Question" },
        sectionType: { type: String },
        
        // Answer data (flexible per question type)
        response: { type: Schema.Types.Mixed },
        
        // Metadata
        answeredAt: { type: Date },
        timeSpent: { type: Number, default: 0 },    // seconds on this question
        isMarkedForReview: { type: Boolean, default: false },
        changeCount: { type: Number, default: 0 },
        
        // Auto-grading result (for objective questions)
        autoScore: {
          points: { type: Number },
          maxPoints: { type: Number },
          isCorrect: { type: Boolean },
        },
      },
    ],

    // Anti-cheat log
    proctorLog: [
      {
        event: {
          type: String,
          enum: [
            "tab_switch",
            "window_blur",
            "fullscreen_exit",
            "copy_attempt",
            "right_click",
            "devtools_open",
            "disconnect",
            "reconnect",
          ],
        },
        timestamp: { type: Date, default: Date.now },
        metadata: { type: Schema.Types.Mixed },
      },
    ],
    tabSwitchCount: { type: Number, default: 0 },

    // Connection tracking
    isConnected: { type: Boolean, default: false },
    lastHeartbeat: { type: Date },
    disconnectedAt: { type: Date },
    reconnectCount: { type: Number, default: 0 },
    
    // Results (populated after evaluation)
    result: {
      overallBandScore: { type: Number },
      sectionScores: [
        {
          sectionType: { type: String },
          rawScore: { type: Number },
          maxScore: { type: Number },
          bandScore: { type: Number },
          percentage: { type: Number },
        },
      ],
      evaluatedAt: { type: Date },
      evaluatedBy: { type: String }, // "auto" | userId
    },

    // IP and device info
    clientInfo: {
      ip: { type: String },
      userAgent: { type: String },
      deviceType: { type: String },
      screenResolution: { type: String },
    },

    attemptNumber: { type: Number, default: 1 },
  },
  {
    timestamps: true,
    collection: "exam_sessions",
  }
);

examSessionSchema.index({ userId: 1, status: 1 });
examSessionSchema.index({ organizationId: 1, status: 1 });
examSessionSchema.index({ examTemplateId: 1, userId: 1 });
examSessionSchema.index({ status: 1, startedAt: 1 });
examSessionSchema.index({ "timer.lastSyncAt": 1 }); // For stale session cleanup

export const ExamSession = model("ExamSession", examSessionSchema);
```

### 2.4 Evaluation Collection

```typescript
// models/evaluation.model.ts

const evaluationSchema = new Schema(
  {
    examSessionId: { type: Types.ObjectId, ref: "ExamSession", required: true },
    questionId: { type: Types.ObjectId, ref: "Question", required: true },
    userId: { type: String, required: true },
    organizationId: { type: String, default: null },

    sectionType: {
      type: String,
      enum: ["listening", "reading", "writing", "speaking"],
      required: true,
    },
    questionType: { type: String, required: true },

    // Student response
    studentResponse: { type: Schema.Types.Mixed },

    // Evaluation type
    evaluationType: {
      type: String,
      enum: ["auto", "manual", "ai"],
      required: true,
    },

    // Scoring
    score: {
      raw: { type: Number },
      max: { type: Number },
      band: { type: Number },
      percentage: { type: Number },
    },

    // Writing-specific evaluation
    writingEvaluation: {
      taskAchievement: { type: Number },     // Band 1-9
      coherenceCohesion: { type: Number },
      lexicalResource: { type: Number },
      grammaticalRange: { type: Number },
      wordCount: { type: Number },
      feedback: { type: String },
      corrections: [
        {
          original: { type: String },
          corrected: { type: String },
          explanation: { type: String },
          category: { type: String },        // grammar, vocabulary, spelling
        },
      ],
    },

    // Speaking-specific evaluation
    speakingEvaluation: {
      fluencyCoherence: { type: Number },
      lexicalResource: { type: Number },
      grammaticalRange: { type: Number },
      pronunciation: { type: Number },
      audioUrl: { type: String },            // Speaking recording
      transcription: { type: String },
      feedback: { type: String },
      durationSeconds: { type: Number },
    },

    // Evaluator info
    evaluatedBy: { type: String },           // "auto" | "ai" | userId
    evaluatedAt: { type: Date },

    // For manual review workflow
    reviewStatus: {
      type: String,
      enum: ["pending", "in_review", "completed", "disputed"],
      default: "completed",
    },
    reviewNotes: { type: String },

    // Credits consumed (for AI evaluation)
    creditsUsed: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    collection: "evaluations",
  }
);

evaluationSchema.index({ examSessionId: 1, sectionType: 1 });
evaluationSchema.index({ userId: 1, sectionType: 1 });
evaluationSchema.index({ organizationId: 1, reviewStatus: 1 });
evaluationSchema.index({ evaluationType: 1, createdAt: -1 });

export const Evaluation = model("Evaluation", evaluationSchema);
```

---

## 3. Index Strategy

### 3.1 PostgreSQL Indexes (via Prisma)

| Table | Index | Type | Purpose |
|---|---|---|---|
| `users` | `email` | UNIQUE | Auth lookup |
| `memberships` | `(userId, organizationId)` | UNIQUE COMPOSITE | Prevent duplicates |
| `memberships` | `(organizationId, role)` | COMPOSITE | List members by role |
| `subscriptions` | `organizationId` | UNIQUE | One sub per org |
| `subscriptions` | `userId` | UNIQUE | One sub per individual |
| `subscriptions` | `status` | BTREE | Active sub queries |
| `subscriptions` | `currentPeriodEnd` | BTREE | Expiry checks |
| `payments` | `(status, createdAt)` | COMPOSITE | Payment listing |
| `payments` | `externalId` | BTREE | Webhook reconciliation |
| `usage_logs` | `(subscriptionId, createdAt)` | COMPOSITE | Usage history |
| `invitations` | `(email, organizationId)` | COMPOSITE | Invite lookup |

### 3.2 MongoDB Indexes

| Collection | Index | Type | Purpose |
|---|---|---|---|
| `questions` | `{ code: 1 }` | UNIQUE | Quick question lookup |
| `questions` | `{ section: 1, questionType: 1, difficulty: 1 }` | COMPOUND | Question bank filtering |
| `questions` | `{ organizationId: 1, section: 1 }` | COMPOUND | Tenant-scoped questions |
| `questions` | `{ tags: 1 }` | MULTIKEY | Tag-based search |
| `exam_templates` | `{ organizationId: 1, status: 1 }` | COMPOUND | Org exam listing |
| `exam_sessions` | `{ userId: 1, status: 1 }` | COMPOUND | Student's active exams |
| `exam_sessions` | `{ organizationId: 1, status: 1 }` | COMPOUND | Org monitoring |
| `exam_sessions` | `{ examTemplateId: 1, userId: 1 }` | COMPOUND | Attempt tracking |
| `evaluations` | `{ examSessionId: 1, sectionType: 1 }` | COMPOUND | Session results |
| `evaluations` | `{ organizationId: 1, reviewStatus: 1 }` | COMPOUND | Pending reviews |

---

## 4. REST API Structure

### 4.1 API Routes Overview

```
BASE: /api/v1

── AUTH ──────────────────────────────────────────
POST   /auth/signup                   # Register (email/password)
POST   /auth/signin                   # Login
POST   /auth/signout                  # Logout
POST   /auth/forgot-password          # Request password reset
POST   /auth/reset-password           # Reset with token
GET    /auth/me                       # Current user profile
PATCH  /auth/me                       # Update profile
POST   /auth/verify-email             # Verify email
GET    /auth/callback/:provider       # OAuth callback
POST   /auth/magic-link               # Magic link login

── ORGANIZATIONS ────────────────────────────────
POST   /organizations                 # Create organization
GET    /organizations/:id             # Get organization details
PATCH  /organizations/:id             # Update organization
DELETE /organizations/:id             # Deactivate organization

GET    /organizations/:id/members     # List members
POST   /organizations/:id/members     # Add member
PATCH  /organizations/:id/members/:memberId   # Update role
DELETE /organizations/:id/members/:memberId   # Remove member

POST   /organizations/:id/invitations        # Send invite
GET    /organizations/:id/invitations        # List invitations
DELETE /organizations/:id/invitations/:invId # Revoke invite
POST   /invitations/:token/accept            # Accept invite

── USERS (Admin) ────────────────────────────────
GET    /users                         # List users (super admin)
GET    /users/:id                     # Get user details
PATCH  /users/:id                     # Update user
PATCH  /users/:id/status              # Suspend/activate

── SUBSCRIPTIONS ────────────────────────────────
GET    /plans                         # List available plans
GET    /plans/:id                     # Plan details

GET    /subscriptions/current         # Get current subscription
POST   /subscriptions                 # Create/start subscription
PATCH  /subscriptions/:id             # Change plan
POST   /subscriptions/:id/cancel      # Cancel subscription
POST   /subscriptions/:id/renew       # Renew subscription

GET    /subscriptions/:id/usage       # Get usage stats
POST   /subscriptions/:id/add-ons     # Purchase add-on

── PAYMENTS ─────────────────────────────────────
POST   /payments/initiate             # Start payment flow
POST   /payments/webhooks/sslcommerz  # SSLCommerz webhook
POST   /payments/webhooks/stripe      # Stripe webhook
GET    /payments/history              # Payment history

── EXAMS ────────────────────────────────────────
POST   /exams                         # Create exam template
GET    /exams                         # List exam templates
GET    /exams/:id                     # Get exam template
PATCH  /exams/:id                     # Update exam template
DELETE /exams/:id                     # Archive exam
POST   /exams/:id/publish             # Publish exam
POST   /exams/:id/duplicate           # Duplicate exam template

── QUESTIONS ────────────────────────────────────
POST   /questions                     # Create question
GET    /questions                     # List questions (filterable)
GET    /questions/:id                 # Get question details
PATCH  /questions/:id                 # Update question
DELETE /questions/:id                 # Archive question
POST   /questions/bulk                # Bulk import questions

── EXAM SESSIONS ────────────────────────────────
POST   /exam-sessions/start           # Start exam session
GET    /exam-sessions/:id             # Get session state
POST   /exam-sessions/:id/answer      # Submit answer (REST fallback)
POST   /exam-sessions/:id/submit      # Submit exam
GET    /exam-sessions/:id/review      # Review submitted exam
GET    /exam-sessions                  # List my sessions

── EVALUATIONS ──────────────────────────────────
GET    /evaluations/pending           # List pending evaluations
GET    /evaluations/:sessionId        # Get evaluations for session
POST   /evaluations/:sessionId/evaluate  # Manual evaluation
PATCH  /evaluations/:id              # Update evaluation
POST   /evaluations/:sessionId/ai    # Trigger AI evaluation

── REPORTS ──────────────────────────────────────
GET    /reports/student/:userId       # Student performance report
GET    /reports/exam/:examId          # Exam analytics
GET    /reports/organization          # Org-level analytics
GET    /reports/band-distribution     # Band score distribution
GET    /reports/progress              # Progress over time
GET    /reports/export                # Export as PDF/CSV

── ANALYTICS (Super Admin) ─────────────────────
GET    /analytics/overview            # Platform overview
GET    /analytics/revenue             # Revenue metrics
GET    /analytics/organizations       # Org metrics
GET    /analytics/exams               # Exam usage metrics

── MEDIA ────────────────────────────────────────
POST   /media/upload                  # Upload media file
GET    /media/:id                     # Get media URL
DELETE /media/:id                     # Delete media

── NOTIFICATIONS ────────────────────────────────
GET    /notifications                 # List notifications
PATCH  /notifications/:id/read        # Mark as read
PATCH  /notifications/read-all        # Mark all as read
```

---

## 5. Access Control Middleware

### 5.1 Middleware Chain

```typescript
// Every protected route goes through this chain:
// 1. auth() → Verify session
// 2. tenant() → Resolve organization context
// 3. rbac(roles) → Check role permission
// 4. subscription(feature) → Check subscription access
// 5. validate(schema) → Zod input validation

router.post(
  "/exams",
  auth(),                                    // Must be logged in
  tenant(),                                  // Resolve org context
  rbac(["ADMIN", "TEACHER"]),                // Only admin/teacher
  subscription("mockTests"),                  // Check test quota
  validate(createExamSchema),                // Validate input
  examController.create                      // Handle request
);
```

### 5.2 Auth Middleware

```typescript
// middleware/auth.middleware.ts
import { betterAuth } from "@/lib/better-auth";

export function auth() {
  return async (req: Request, res: Response, next: NextFunction) => {
    const session = await betterAuth.api.getSession({
      headers: req.headers,
    });

    if (!session) {
      throw new ApiError(401, "Unauthorized");
    }

    req.user = session.user;
    req.session = session.session;
    next();
  };
}
```

### 5.3 Tenant Middleware

```typescript
// middleware/tenant.middleware.ts
export function tenant() {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    // Check if user belongs to an organization
    const membership = await prisma.membership.findFirst({
      where: {
        userId: user.id,
        status: "ACTIVE",
      },
      include: { organization: true },
    });

    if (membership) {
      req.organizationId = membership.organizationId;
      req.orgRole = membership.role;
      req.organization = membership.organization;
    } else {
      // Individual user — no organization
      req.organizationId = null;
      req.orgRole = null;
      req.organization = null;
    }

    // Super admin override
    if (user.globalRole === "SUPER_ADMIN") {
      // Can optionally scope to any org via header
      const targetOrg = req.headers["x-organization-id"] as string;
      if (targetOrg) {
        req.organizationId = targetOrg;
      }
    }

    next();
  };
}
```

### 5.4 RBAC Middleware

```typescript
// middleware/rbac.middleware.ts
export function rbac(allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    // Super admin always passes
    if (user.globalRole === "SUPER_ADMIN") return next();

    // Org role check
    if (req.orgRole && allowedRoles.includes(req.orgRole)) {
      return next();
    }

    // Individual user — check if "STUDENT" role is allowed
    if (!req.organizationId && allowedRoles.includes("STUDENT")) {
      return next();
    }

    throw new ApiError(403, "Insufficient permissions");
  };
}
```

---

## 6. Subscription Enforcement Logic

### 6.1 Access Resolution

```typescript
// services/subscription.service.ts

export class SubscriptionService {
  /**
   * Unified access check — works for both B2B and B2C
   */
  async getUserAccess(userId: string): Promise<SubscriptionAccess> {
    // 1. Check if user belongs to an organization
    const membership = await prisma.membership.findFirst({
      where: { userId, status: "ACTIVE" },
    });

    let subscription: Subscription | null;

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

    if (!subscription || subscription.status !== "ACTIVE") {
      return {
        hasAccess: false,
        reason: "No active subscription",
        limits: getFreeTierLimits(),
      };
    }

    // Check if subscription period is valid
    if (new Date() > subscription.currentPeriodEnd) {
      return {
        hasAccess: false,
        reason: "Subscription expired",
        limits: getFreeTierLimits(),
      };
    }

    return {
      hasAccess: true,
      subscription,
      limits: {
        maxStudents: subscription.maxStudents,
        maxTeachers: subscription.maxTeachers,
        maxMockTests: subscription.maxMockTests,
        aiCredits: subscription.aiCredits + this.getAddOnCredits(subscription.addOns),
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
    action: UsageAction,
    credits: number,
    metadata?: Record<string, any>
  ): Promise<void> {
    await prisma.$transaction([
      // Update usage counter
      prisma.subscription.update({
        where: { id: subscriptionId },
        data: {
          ...(action === "MOCK_TEST" && { mockTestsUsed: { increment: 1 } }),
          ...(action === "AI_WRITING_EVAL" && { aiCreditsUsed: { increment: 1 } }),
          ...(action === "AI_SPEAKING_EVAL" && { aiCreditsUsed: { increment: 2 } }),
          ...(action === "STUDENT_ADDED" && { studentsUsed: { increment: 1 } }),
        },
      }),
      // Log the usage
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

  private getAddOnCredits(addOns: AddOn[]): number {
    return addOns
      .filter((a) => a.type === "AI_CREDITS" && (!a.expiresAt || a.expiresAt > new Date()))
      .reduce((sum, a) => sum + (a.quantity - a.consumed), 0);
  }
}
```

### 6.2 Subscription Middleware

```typescript
// middleware/subscription.middleware.ts
export function subscription(feature: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const subService = new SubscriptionService();
    
    const actionMap: Record<string, string> = {
      mockTests: "mockTest",
      aiWriting: "aiWriting",
      aiSpeaking: "aiSpeaking",
      students: "addStudent",
      teachers: "addTeacher",
    };

    const action = actionMap[feature];
    if (!action) return next(); // No quota check needed

    const result = await subService.canPerformAction(req.user.id, action as any);
    
    if (!result.allowed) {
      throw new ApiError(402, result.reason || "Subscription limit reached", {
        code: "QUOTA_EXCEEDED",
        feature,
      });
    }

    next();
  };
}
```

---

## 7. Usage Tracking Design

### 7.1 Usage Flow

```
User Action → Middleware Check → Service Execution → Credit Deduction → Usage Log
     │              │                   │                   │               │
     ▼              ▼                   ▼                   ▼               ▼
  "Start        "Can user        "Create exam        "Atomic           "Log for
   Mock Test"    do this?"        session"           decrement"        analytics"
```

### 7.2 Usage Reset (Billing Cycle)

```typescript
// Cron job: runs daily at midnight
// Checks subscriptions where currentPeriodEnd <= now

export async function resetUsageForRenewedSubscriptions() {
  const expiredSubs = await prisma.subscription.findMany({
    where: {
      status: "ACTIVE",
      currentPeriodEnd: { lte: new Date() },
    },
  });

  for (const sub of expiredSubs) {
    // Check if payment is received for next period
    const hasPayment = await checkPaymentForNextPeriod(sub);
    
    if (hasPayment) {
      await prisma.subscription.update({
        where: { id: sub.id },
        data: {
          mockTestsUsed: 0,
          aiCreditsUsed: 0,
          // Don't reset students/teachers — they persist
          currentPeriodStart: sub.currentPeriodEnd,
          currentPeriodEnd: addInterval(sub.currentPeriodEnd, sub.billingInterval),
        },
      });
    } else {
      await prisma.subscription.update({
        where: { id: sub.id },
        data: { status: "PAST_DUE" },
      });
    }
  }
}
```

### 7.3 Usage Analytics Query

```typescript
// Get daily usage breakdown for dashboard
async function getUsageAnalytics(subscriptionId: string, period: number = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - period);

  return prisma.usageLog.groupBy({
    by: ["action"],
    where: {
      subscriptionId,
      createdAt: { gte: startDate },
    },
    _sum: { credits: true },
    _count: true,
  });
}
```
