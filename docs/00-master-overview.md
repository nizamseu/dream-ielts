# Dream IELTS — Master System Design Overview

> **Production-Grade Computer-Based IELTS Exam Simulation Platform**
> Multi-tenant SaaS supporting B2B (Coaching Centers) + B2C (Individual Learners)

---

## Quick Reference

| Document | File | Content |
|---|---|---|
| **System Architecture** | [01-system-architecture.md](./01-system-architecture.md) | High-level architecture, module breakdown, infrastructure, Socket.IO design, scaling roadmap, security |
| **Backend & Database** | [02-backend-database-design.md](./02-backend-database-design.md) | Prisma schema, Mongoose schemas, indexes, REST API (80+ endpoints), access control, subscription enforcement |
| **Exam Engine** | [03-exam-engine-design.md](./03-exam-engine-design.md) | Question schemas (all IELTS types), answer schemas, registry pattern, evaluation logic, timer, autosave, anti-cheat |
| **Admin Dashboard** | [04-admin-dashboard-design.md](./04-admin-dashboard-design.md) | Next.js architecture, 50+ routes, component breakdown, role-based UI, data flow, wireframes |

---

## Tech Stack Summary

| Layer | Technology |
|---|---|
| Backend API | Node.js + Express.js (TypeScript) |
| Admin Dashboard | Next.js 15 (App Router) + Tailwind CSS + shadcn/ui |
| Auth | Better Auth |
| SQL Database | PostgreSQL (via Prisma ORM) |
| NoSQL Database | MongoDB (via Mongoose) |
| Cache | Redis |
| Real-time | Socket.IO |
| Validation | Zod |
| Media Storage | Cloudinary / AWS S3 (configurable) |
| Monorepo | Turborepo + pnpm |

---

## Multi-Tenant Architecture

```
Dream IELTS (Platform)
│
├── Organization A (Coaching Center) ─── Subscription (B2B)
│     ├── Admin (org_admin)
│     ├── Teachers
│     └── Students (quota-limited)
│
├── Organization B ─── Subscription (B2B)
│     ├── Admin
│     └── Students
│
└── Individual User ─── Subscription (B2C)
      └── Student (self-managed)
```

**Key Design Decision:** ONE unified subscription system for both B2B and B2C. A subscription belongs to either `organizationId` OR `userId`, never both.

---

## Data Strategy: PostgreSQL vs MongoDB

| PostgreSQL (Prisma) | MongoDB (Mongoose) |
|---|---|
| Users & Authentication | Questions (flexible schemas) |
| Organizations & Memberships | Exam Templates |
| Subscriptions & Plans | Exam Sessions (live state) |
| Payments & Billing | Answers (varied structures) |
| Usage Logs | Evaluations |
| Invitations | Media Metadata |

**Rationale:** Relational data (users, billing, subscriptions) goes to PostgreSQL for ACID guarantees. Document data (questions with varied structures, exam sessions with nested answers) goes to MongoDB for schema flexibility.

---

## Credit System

| Action | Credits |
|---|---|
| Writing evaluation (AI) | 1 credit |
| Speaking evaluation (AI) | 2 credits |
| Manual evaluation | 0 credits |
| Mock test start | 1 mock test quota |

Credits are tracked per subscription. Add-on purchases extend limits.

---

## Role Hierarchy

| Role | Scope | Capabilities |
|---|---|---|
| **Super Admin** | Platform-wide | Manage orgs, users, plans, platform analytics, revenue |
| **Org Admin** | Organization | Manage members, exams, view reports, manage billing |
| **Teacher** | Assigned students | Create exams, evaluate, view student reports |
| **Student** | Self | Take exams (via separate student app) |

---

## Exam Types Supported

### Listening (6 types)
`fill_blank` · `multiple_choice` · `matching` · `map_label` · `short_answer` · `flowchart`

### Reading (11 types)
`multiple_choice` · `true_false_not_given` · `yes_no_not_given` · `matching_heading` · `matching_info` · `matching_feature` · `matching_sentence_end` · `fill_blank` · `summary_completion` · `diagram_label` · `short_answer`

### Writing (3 types)
`essay` · `letter` · `graph_description`

### Speaking (3 types)
`interview` · `cue_card` · `discussion`

**Total: 23 question types** — all implemented via a Strategy / Registry pattern for extensibility.

---

## Scaling Phases

| Phase | Users | Infrastructure |
|---|---|---|
| **MVP** | 0–500 | Docker Compose, single VPS |
| **Growth** | 500–5K | 3 API instances, Redis cluster, read replicas |
| **Scale** | 5K–50K | Kubernetes, sharded MongoDB, Elasticsearch |
| **Enterprise** | 50K+ | Microservices, multi-region, event bus |

---

## Implementation Priority (Suggested)

### Phase 1: Foundation (Weeks 1-4)
1. Monorepo setup (Turborepo + pnpm)
2. PostgreSQL schema + Prisma setup
3. Better Auth integration
4. Organization + Membership CRUD
5. RBAC middleware
6. Basic admin dashboard shell (Next.js + sidebar)

### Phase 2: Subscription Engine (Weeks 5-6)
1. Plan management
2. Unified subscription system
3. Usage tracking
4. Payment integration (SSLCommerz)
5. Subscription middleware enforcement

### Phase 3: Exam Engine (Weeks 7-10)
1. MongoDB schemas (Questions, Templates, Sessions)
2. Question-type registry + handlers (start with 5 most common)
3. Exam template CRUD
4. Exam session lifecycle
5. Server-side timer
6. Socket.IO integration (autosave, timer sync)
7. Auto-grading for objective types

### Phase 4: Evaluation & Reporting (Weeks 11-13)
1. Manual evaluation workflow (writing/speaking)
2. AI evaluation integration (pluggable provider)
3. Band score calculation
4. Student performance reports
5. Organization analytics

### Phase 5: Polish & Production (Weeks 14-16)
1. Anti-cheating implementation
2. Live exam monitoring dashboard
3. Notification system
4. CSV/PDF exports
5. Performance optimization
6. Production deployment (Docker + CI/CD)

---

## Key Design Patterns Used

| Pattern | Where | Why |
|---|---|---|
| **Strategy / Registry** | Question type handlers | Extensible question types without if/else chains |
| **Middleware Chain** | Auth → Tenant → RBAC → Subscription → Validate | Clean separation of cross-cutting concerns |
| **Adapter** | Storage (S3 / Cloudinary) | Swap storage provider without code changes |
| **Observer** | Socket.IO events | Real-time updates without polling |
| **State Machine** | Exam session lifecycle | Enforce valid state transitions |
| **Repository** | Prisma / Mongoose services | Abstract database access |
| **BFF (Backend For Frontend)** | Next.js API routes proxy | Simplify client-side API calls |

---

## Open Decisions

1. **AI Provider for Evaluation** — OpenAI GPT-4o vs Google Gemini vs local model? (Configurable by design)
2. **Student App** — Separate Next.js app or part of admin? (Recommended: separate)
3. **Audio Recording** — Browser MediaRecorder API → upload to S3/Cloudinary
4. **SMS/Email Notifications** — Provider choice (Twilio, Resend, Nodemailer)
5. **PDF Report Generation** — Puppeteer vs React-PDF vs jsPDF
