# AGENT 1: SYSTEM ARCHITECTURE — Dream IELTS

## 1. High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           CLIENTS                                          │
│  ┌──────────────┐  ┌──────────────────┐  ┌────────────────────────────┐    │
│  │  Student App  │  │  Admin Dashboard │  │  Organization Portal       │    │
│  │  (Browser)    │  │  (Next.js SSR)   │  │  (Next.js SSR)             │    │
│  └──────┬───────┘  └───────┬──────────┘  └────────────┬───────────────┘    │
└─────────┼──────────────────┼──────────────────────────┼────────────────────┘
          │                  │                          │
          ▼                  ▼                          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        LOAD BALANCER / REVERSE PROXY                       │
│                          (Nginx / AWS ALB)                                 │
└─────────────────────────────────────┬───────────────────────────────────────┘
                                  │
          ┌───────────────────────┼───────────────────────┐
          ▼                       ▼                       ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────────┐
│   API Gateway    │  │   Socket.IO      │  │   Admin API (Next.js     │
│   (Express.js)   │  │   Server         │  │   Route Handlers)        │
│   Port: 4000     │  │   Port: 4001     │  │   Port: 3000             │
│                  │  │                  │  │                          │
│  ┌────────────┐  │  │  ┌────────────┐  │  │  ┌──────────────────┐   │
│  │ Auth       │  │  │  │ Exam       │  │  │  │ Server Actions   │   │
│  │ Middleware │  │  │  │ Namespace  │  │  │  │ + API Routes     │   │
│  ├────────────┤  │  │  ├────────────┤  │  │  └──────────────────┘   │
│  │ Tenant     │  │  │  │ Proctoring │  │  │                          │
│  │ Middleware │  │  │  │ Namespace  │  │  └──────────────────────────┘
│  ├────────────┤  │  │  ├────────────┤  │
│  │ Rate       │  │  │  │ Dashboard  │  │
│  │ Limiter    │  │  │  │ Namespace  │  │
│  ├────────────┤  │  │  └────────────┘  │
│  │ Zod        │  │  │                  │
│  │ Validator  │  │  └──────────────────┘
│  └────────────┘  │
└────────┬─────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          SERVICE LAYER                                      │
│                                                                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐ │
│  │  Auth    │ │  Exam    │ │  Sub     │ │  Eval    │ │  Notification    │ │
│  │  Service │ │  Service │ │  Service │ │  Service │ │  Service         │ │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────────────┘ │
└───────┼────────────┼────────────┼────────────┼────────────┼────────────────┘
        │            │            │            │            │
        ▼            ▼            ▼            ▼            ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          DATA LAYER                                         │
│                                                                             │
│  ┌────────────────────┐  ┌────────────────────┐  ┌──────────────────────┐  │
│  │   PostgreSQL       │  │   MongoDB          │  │   Redis (Cache)      │  │
│  │   (via Prisma)     │  │   (via Mongoose)   │  │                      │  │
│  │                    │  │                    │  │   • Session store     │  │
│  │   • Users          │  │   • Questions      │  │   • Rate limiting    │  │
│  │   • Organizations  │  │   • Answers        │  │   • Exam state cache │  │
│  │   • Subscriptions  │  │   • Exam Sessions  │  │   • Socket adapter   │  │
│  │   • Payments       │  │   • Evaluations    │  │                      │  │
│  │   • Roles          │  │   • Media Metadata │  │                      │  │
│  └────────────────────┘  └────────────────────┘  └──────────────────────┘  │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │   Object Storage (Cloudinary / AWS S3 — configurable)                 │  │
│  │   • Audio files (Listening section)                                   │  │
│  │   • Image assets (Reading diagrams, maps)                             │  │
│  │   • Speaking recordings                                               │  │
│  │   • Writing scan uploads                                              │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Module Breakdown (Express Structure)

```
dream-ielts/
├── apps/
│   ├── api/                          # Express.js Backend
│   │   ├── src/
│   │   │   ├── index.ts              # App entry point
│   │   │   ├── server.ts             # Express + Socket.IO bootstrap
│   │   │   ├── config/
│   │   │   │   ├── env.ts            # Environment variables (Zod validated)
│   │   │   │   ├── database.ts       # Prisma + Mongoose connections
│   │   │   │   ├── storage.ts        # S3/Cloudinary adapter config
│   │   │   │   ├── auth.ts           # Better Auth configuration
│   │   │   │   └── socket.ts         # Socket.IO configuration
│   │   │   │
│   │   │   ├── lib/
│   │   │   │   ├── prisma.ts         # Prisma client singleton
│   │   │   │   ├── mongoose.ts       # Mongoose connection manager
│   │   │   │   ├── redis.ts          # Redis client
│   │   │   │   ├── storage/
│   │   │   │   │   ├── interface.ts  # IStorageProvider
│   │   │   │   │   ├── s3.ts         # S3 implementation
│   │   │   │   │   └── cloudinary.ts # Cloudinary implementation
│   │   │   │   ├── better-auth.ts    # Better Auth instance
│   │   │   │   └── zod-schemas/      # Shared Zod schemas
│   │   │   │       ├── auth.schema.ts
│   │   │   │       ├── exam.schema.ts
│   │   │   │       ├── subscription.schema.ts
│   │   │   │       └── organization.schema.ts
│   │   │   │
│   │   │   ├── middleware/
│   │   │   │   ├── auth.middleware.ts         # Better Auth session check
│   │   │   │   ├── tenant.middleware.ts       # Multi-tenant isolation
│   │   │   │   ├── rbac.middleware.ts         # Role-based access
│   │   │   │   ├── subscription.middleware.ts # Plan/quota enforcement
│   │   │   │   ├── rate-limit.middleware.ts   # Rate limiting
│   │   │   │   ├── validate.middleware.ts     # Zod validation wrapper
│   │   │   │   └── error.middleware.ts        # Global error handler
│   │   │   │
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── auth.controller.ts
│   │   │   │   │   ├── auth.service.ts
│   │   │   │   │   ├── auth.routes.ts
│   │   │   │   │   └── auth.schema.ts
│   │   │   │   │
│   │   │   │   ├── organization/
│   │   │   │   │   ├── organization.controller.ts
│   │   │   │   │   ├── organization.service.ts
│   │   │   │   │   ├── organization.routes.ts
│   │   │   │   │   └── organization.schema.ts
│   │   │   │   │
│   │   │   │   ├── user/
│   │   │   │   │   ├── user.controller.ts
│   │   │   │   │   ├── user.service.ts
│   │   │   │   │   ├── user.routes.ts
│   │   │   │   │   └── user.schema.ts
│   │   │   │   │
│   │   │   │   ├── subscription/
│   │   │   │   │   ├── subscription.controller.ts
│   │   │   │   │   ├── subscription.service.ts
│   │   │   │   │   ├── subscription.routes.ts
│   │   │   │   │   ├── plan.service.ts
│   │   │   │   │   ├── usage.service.ts
│   │   │   │   │   └── subscription.schema.ts
│   │   │   │   │
│   │   │   │   ├── payment/
│   │   │   │   │   ├── payment.controller.ts
│   │   │   │   │   ├── payment.service.ts
│   │   │   │   │   ├── payment.routes.ts
│   │   │   │   │   ├── providers/
│   │   │   │   │   │   ├── interface.ts
│   │   │   │   │   │   ├── sslcommerz.ts
│   │   │   │   │   │   └── stripe.ts
│   │   │   │   │   └── payment.schema.ts
│   │   │   │   │
│   │   │   │   ├── exam/
│   │   │   │   │   ├── exam.controller.ts
│   │   │   │   │   ├── exam.service.ts
│   │   │   │   │   ├── exam.routes.ts
│   │   │   │   │   ├── question.service.ts
│   │   │   │   │   ├── question-types/        # Registry pattern
│   │   │   │   │   │   ├── registry.ts
│   │   │   │   │   │   ├── base.handler.ts
│   │   │   │   │   │   ├── listening/
│   │   │   │   │   │   │   ├── fill-blank.handler.ts
│   │   │   │   │   │   │   ├── multiple-choice.handler.ts
│   │   │   │   │   │   │   ├── matching.handler.ts
│   │   │   │   │   │   │   ├── map-label.handler.ts
│   │   │   │   │   │   │   ├── short-answer.handler.ts
│   │   │   │   │   │   │   └── flowchart.handler.ts
│   │   │   │   │   │   ├── reading/
│   │   │   │   │   │   │   ├── multiple-choice.handler.ts
│   │   │   │   │   │   │   ├── true-false-not-given.handler.ts
│   │   │   │   │   │   │   ├── yes-no-not-given.handler.ts
│   │   │   │   │   │   │   ├── matching-heading.handler.ts
│   │   │   │   │   │   │   ├── matching-info.handler.ts
│   │   │   │   │   │   │   ├── matching-feature.handler.ts
│   │   │   │   │   │   │   ├── matching-sentence-end.handler.ts
│   │   │   │   │   │   │   ├── fill-blank.handler.ts
│   │   │   │   │   │   │   ├── summary-completion.handler.ts
│   │   │   │   │   │   │   ├── diagram-label.handler.ts
│   │   │   │   │   │   │   └── short-answer.handler.ts
│   │   │   │   │   │   ├── writing/
│   │   │   │   │   │   │   ├── essay.handler.ts
│   │   │   │   │   │   │   ├── letter.handler.ts
│   │   │   │   │   │   │   └── graph-description.handler.ts
│   │   │   │   │   │   └── speaking/
│   │   │   │   │   │       ├── interview.handler.ts
│   │   │   │   │   │       ├── cue-card.handler.ts
│   │   │   │   │   │       └── discussion.handler.ts
│   │   │   │   │   └── exam.schema.ts
│   │   │   │   │
│   │   │   │   ├── exam-session/
│   │   │   │   │   ├── session.controller.ts
│   │   │   │   │   ├── session.service.ts
│   │   │   │   │   ├── session.routes.ts
│   │   │   │   │   ├── timer.service.ts
│   │   │   │   │   ├── autosave.service.ts
│   │   │   │   │   └── session.schema.ts
│   │   │   │   │
│   │   │   │   ├── evaluation/
│   │   │   │   │   ├── evaluation.controller.ts
│   │   │   │   │   ├── evaluation.service.ts
│   │   │   │   │   ├── evaluation.routes.ts
│   │   │   │   │   ├── scorers/
│   │   │   │   │   │   ├── listening.scorer.ts
│   │   │   │   │   │   ├── reading.scorer.ts
│   │   │   │   │   │   ├── writing.scorer.ts
│   │   │   │   │   │   └── speaking.scorer.ts
│   │   │   │   │   └── evaluation.schema.ts
│   │   │   │   │
│   │   │   │   ├── report/
│   │   │   │   │   ├── report.controller.ts
│   │   │   │   │   ├── report.service.ts
│   │   │   │   │   ├── report.routes.ts
│   │   │   │   │   └── report.schema.ts
│   │   │   │   │
│   │   │   │   ├── notification/
│   │   │   │   │   ├── notification.controller.ts
│   │   │   │   │   ├── notification.service.ts
│   │   │   │   │   ├── notification.routes.ts
│   │   │   │   │   └── notification.schema.ts
│   │   │   │   │
│   │   │   │   └── analytics/
│   │   │   │       ├── analytics.controller.ts
│   │   │   │       ├── analytics.service.ts
│   │   │   │       └── analytics.routes.ts
│   │   │   │
│   │   │   ├── socket/
│   │   │   │   ├── index.ts                   # Socket.IO server setup
│   │   │   │   ├── auth.socket.ts             # Socket auth middleware
│   │   │   │   ├── namespaces/
│   │   │   │   │   ├── exam.namespace.ts      # Exam real-time events
│   │   │   │   │   ├── proctor.namespace.ts   # Anti-cheat monitoring
│   │   │   │   │   └── dashboard.namespace.ts # Live dashboard updates
│   │   │   │   └── handlers/
│   │   │   │       ├── exam.handler.ts
│   │   │   │       ├── autosave.handler.ts
│   │   │   │       └── timer.handler.ts
│   │   │   │
│   │   │   ├── utils/
│   │   │   │   ├── api-response.ts
│   │   │   │   ├── api-error.ts
│   │   │   │   ├── logger.ts
│   │   │   │   ├── crypto.ts
│   │   │   │   └── helpers.ts
│   │   │   │
│   │   │   └── types/
│   │   │       ├── express.d.ts
│   │   │       ├── socket.d.ts
│   │   │       └── global.d.ts
│   │   │
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   ├── migrations/
│   │   │   └── seed.ts
│   │   │
│   │   ├── tests/
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── admin/                         # Next.js Admin Dashboard
│       ├── src/app/
│       ├── src/components/
│       ├── src/lib/
│       ├── package.json
│       └── tsconfig.json
│
├── packages/
│   └── shared/                        # Shared types, Zod schemas, constants
│       ├── src/
│       │   ├── types/
│       │   ├── schemas/
│       │   ├── constants/
│       │   └── utils/
│       ├── package.json
│       └── tsconfig.json
│
├── docker-compose.yml
├── turbo.json
├── package.json
└── pnpm-workspace.yaml
```

---

## 3. Infrastructure Design

### 3.1 Deployment Architecture

```
┌───────────────────────────────────────────────────────┐
│                   PRODUCTION ENV                       │
│                                                       │
│  ┌─────────────────────────────────────────────────┐  │
│  │              Docker Compose / K8s                │  │
│  │                                                 │  │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐        │  │
│  │  │ API x3  │  │ Socket  │  │ Admin   │        │  │
│  │  │ (Express│  │ x2      │  │ (Next)  │        │  │
│  │  │  + PM2) │  │         │  │         │        │  │
│  │  └────┬────┘  └────┬────┘  └────┬────┘        │  │
│  │       │            │            │              │  │
│  │  ┌────▼────────────▼────────────▼────┐        │  │
│  │  │         Nginx Reverse Proxy        │        │  │
│  │  │  api.dreamielts.com → API          │        │  │
│  │  │  ws.dreamielts.com  → Socket.IO    │        │  │
│  │  │  admin.dreamielts.com → Next.js    │        │  │
│  │  └───────────────────────────────────┘        │  │
│  └─────────────────────────────────────────────────┘  │
│                                                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │
│  │ PG (RDS) │  │ MongoDB  │  │ Redis (Cluster)  │   │
│  │ Primary  │  │ Atlas /  │  │ ElastiCache      │   │
│  │ + Read   │  │ Replica  │  │                   │   │
│  │ Replicas │  │ Set      │  │                   │   │
│  └──────────┘  └──────────┘  └──────────────────┘   │
└───────────────────────────────────────────────────────┘
```

### 3.2 Environment Strategy

| Environment | Purpose | Database | Notes |
|---|---|---|---|
| `local` | Development | Docker Compose (PG + Mongo + Redis) | Hot reload, seeded data |
| `staging` | QA + Integration | Managed services (small tier) | Mirror prod config |
| `production` | Live | Managed services (scaled) | HA, backups, monitoring |

### 3.3 Infrastructure Components

| Component | Technology | Purpose |
|---|---|---|
| **Compute** | Docker + PM2 (or ECS/K8s) | Run API, Socket, Admin |
| **SQL Database** | PostgreSQL 16 (RDS/Supabase) | Users, Orgs, Subs, Billing |
| **NoSQL Database** | MongoDB 7 (Atlas) | Exams, Questions, Sessions |
| **Cache** | Redis 7 (ElastiCache) | Sessions, rate limits, exam cache |
| **Object Storage** | S3 / Cloudinary | Media assets |
| **Reverse Proxy** | Nginx | Routing, SSL, load balancing |
| **Monitoring** | Prometheus + Grafana | Metrics, alerts |
| **Logging** | Pino → ELK / CloudWatch | Structured logging |
| **CI/CD** | GitHub Actions | Test → Build → Deploy pipeline |

---

## 4. Real-time Design with Socket.IO

### 4.1 Namespace Architecture

```typescript
// Socket.IO Server Structure
io.of("/exam")       // Exam-specific real-time events
io.of("/proctor")    // Anti-cheat monitoring
io.of("/dashboard")  // Live admin dashboard updates
```

### 4.2 Exam Namespace Events

```typescript
// ── /exam namespace ──

// Client → Server
"exam:start"            // Student starts exam
"exam:answer:save"      // Autosave answer (debounced)
"exam:answer:submit"    // Explicit save
"exam:section:navigate" // Move between sections
"exam:submit"           // Submit full exam
"exam:heartbeat"        // Client alive ping (every 10s)

// Server → Client
"exam:timer:sync"       // Server-authoritative timer sync (every 30s)
"exam:timer:warning"    // Warning at 5m, 1m remaining
"exam:timer:expired"    // Time up — auto-submit
"exam:state:restored"   // Restore state on reconnect
"exam:section:locked"   // Section time expired
"exam:submitted"        // Confirmation of submission
```

### 4.3 Proctor Namespace Events

```typescript
// ── /proctor namespace ──

// Client → Server
"proctor:tab:switch"      // Student switched tab
"proctor:window:blur"     // Window lost focus
"proctor:fullscreen:exit" // Exited fullscreen
"proctor:copy:attempt"    // Copy attempt detected

// Server → Client (to admin monitoring)
"proctor:alert"           // Real-time alert to admin
"proctor:student:status"  // Active/Idle/Suspicious status
```

### 4.4 Dashboard Namespace Events

```typescript
// ── /dashboard namespace ──

// Server → Client (admin dashboard)
"dashboard:exam:live"         // Live exam status updates
"dashboard:student:connected" // Student connection status
"dashboard:metrics:update"    // Real-time metrics
```

### 4.5 Connection Lifecycle

```
Student connects → Authenticate (Better Auth token via handshake)
                 → Join room: exam:{sessionId}
                 → Receive current state (if resuming)
                 → Heartbeat loop starts

On disconnect   → Mark disconnected (grace period: 60s)
                → If reconnect within grace → restore state
                → If grace expires → auto-submit

On submit       → Validate all answers server-side
                → Calculate score for auto-gradable sections
                → Mark session complete
                → Emit "exam:submitted"
```

### 4.6 Socket Authentication

```typescript
// Socket.IO middleware for auth
io.of("/exam").use(async (socket, next) => {
  const token = socket.handshake.auth.token;
  const session = await betterAuth.api.getSession({
    headers: { authorization: `Bearer ${token}` }
  });
  if (!session) return next(new Error("Unauthorized"));

  socket.data.user = session.user;
  socket.data.organizationId = session.user.organizationId;
  next();
});
```

---

## 5. Scaling Roadmap

### Phase 1: MVP (0–500 concurrent users)

| Component | Setup |
|---|---|
| API | Single instance + PM2 (cluster mode) |
| Socket.IO | Single instance |
| PostgreSQL | Single instance (managed) |
| MongoDB | Single replica set |
| Redis | Single instance |
| Storage | Cloudinary (simpler start) |
| Deployment | Docker Compose on single VPS |

### Phase 2: Growth (500–5,000 concurrent users)

| Component | Upgrade |
|---|---|
| API | 3 instances behind Nginx |
| Socket.IO | 2 instances + Redis adapter |
| PostgreSQL | Primary + 2 read replicas |
| MongoDB | 3-node replica set |
| Redis | Cluster mode (3 nodes) |
| Storage | Migrate to S3 (CDN via CloudFront) |
| Deployment | Docker Swarm or ECS |
| Monitoring | Prometheus + Grafana + PagerDuty |

### Phase 3: Scale (5,000–50,000 concurrent users)

| Component | Upgrade |
|---|---|
| API | Kubernetes (HPA, auto-scale) |
| Socket.IO | Dedicated cluster (4+ pods) + Redis adapter |
| PostgreSQL | RDS Multi-AZ + PgBouncer |
| MongoDB | Sharded cluster (shard by organizationId) |
| Redis | ElastiCache clustered |
| CDN | CloudFront for all static + media |
| Search | Elasticsearch for question bank search |
| Deployment | Kubernetes (EKS) + Terraform |

### Phase 4: Enterprise (50,000+ concurrent users)

| Component | Upgrade |
|---|---|
| Architecture | Microservices (exam, auth, billing, evaluation) |
| API Gateway | Kong / AWS API Gateway |
| Event Bus | NATS / Kafka for inter-service communication |
| Database | Per-service databases |
| Multi-Region | Active-active across 2+ regions |
| Compliance | SOC 2, GDPR, data residency |

---

## 6. Security Architecture

### 6.1 Authentication Flow

```
┌──────────┐     ┌───────────────┐     ┌──────────────┐
│  Client  │────>│  Better Auth  │────>│  PostgreSQL   │
│          │<────│  (Session)    │<────│  (User table) │
└──────────┘     └───────────────┘     └──────────────┘
                        │
                        ▼
                 ┌───────────────┐
                 │  Session in   │
                 │  Redis Cache  │
                 └───────────────┘
```

### 6.2 Security Layers

| Layer | Implementation |
|---|---|
| **Authentication** | Better Auth (email/password, OAuth, magic link) |
| **Authorization** | RBAC middleware (super_admin, org_admin, teacher, student) |
| **Tenant Isolation** | All queries scoped by `organizationId` |
| **Input Validation** | Zod schemas on every endpoint |
| **Rate Limiting** | Redis-backed sliding window |
| **CORS** | Whitelist allowed origins |
| **Helmet** | Security headers |
| **SQL Injection** | Prisma parameterized queries |
| **NoSQL Injection** | Mongoose schema validation |
| **File Upload** | Type + size validation, virus scan |
| **API Versioning** | `/api/v1/` prefix |

---

## 7. Data Flow — Exam Lifecycle

```
 ┌──────┐    ┌──────────┐    ┌───────────┐    ┌──────────┐    ┌──────────┐
 │CREATE│───>│ ASSIGN   │───>│  START    │───>│ IN       │───>│ SUBMIT   │
 │ EXAM │    │ TO USERS │    │  SESSION  │    │ PROGRESS │    │          │
 └──────┘    └──────────┘    └───────────┘    └──────────┘    └──────────┘
   Admin       Admin/          Student          Student          Student/
   Teacher     Teacher                          Socket.IO        Auto
                                                  │
                                                  ▼
                                            ┌──────────┐    ┌──────────┐
                                            │ EVALUATE │───>│ REPORT   │
                                            │          │    │ GENERATE │
                                            └──────────┘    └──────────┘
                                              Auto-grade      System
                                              + Manual
```
