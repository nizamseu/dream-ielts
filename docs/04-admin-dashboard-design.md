# AGENT 4: ADMIN DASHBOARD DESIGN — Dream IELTS

## 1. Dashboard Architecture

### 1.1 Technology Stack

```
┌─────────────────────────────────────────────────────────┐
│                   ADMIN DASHBOARD                        │
│                                                         │
│  Framework:    Next.js 15 (App Router)                  │
│  Styling:      Tailwind CSS v4                          │
│  Components:   shadcn/ui                                │
│  State:        React Query (TanStack Query)             │
│  Forms:        React Hook Form + Zod                    │
│  Charts:       Recharts                                 │
│  Tables:       TanStack Table                           │
│  Real-time:    Socket.IO Client                         │
│  File Upload:  uploadthing or direct S3/Cloudinary      │
│  Auth:         Better Auth (client SDK)                  │
│  Icons:        Lucide React                             │
│  Date:         date-fns                                 │
│  Toast:        Sonner                                   │
│  Markdown:     MDX / react-markdown                     │
└─────────────────────────────────────────────────────────┘
```

### 1.2 Folder Structure

```
apps/admin/
├── src/
│   ├── app/
│   │   ├── (auth)/                      # Auth routes (no sidebar)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   └── page.tsx
│   │   │   ├── forgot-password/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx               # Auth layout (centered card)
│   │   │
│   │   ├── (dashboard)/                 # Dashboard routes (with sidebar)
│   │   │   ├── layout.tsx               # Dashboard shell: sidebar + topbar
│   │   │   ├── page.tsx                 # Home / Overview
│   │   │   │
│   │   │   ├── organizations/
│   │   │   │   ├── page.tsx             # List organizations
│   │   │   │   ├── new/page.tsx         # Create organization
│   │   │   │   └── [orgId]/
│   │   │   │       ├── page.tsx         # Org overview
│   │   │   │       ├── members/page.tsx
│   │   │   │       ├── subscription/page.tsx
│   │   │   │       ├── settings/page.tsx
│   │   │   │       └── analytics/page.tsx
│   │   │   │
│   │   │   ├── users/
│   │   │   │   ├── page.tsx             # List all users
│   │   │   │   └── [userId]/
│   │   │   │       ├── page.tsx         # User detail
│   │   │   │       └── activity/page.tsx
│   │   │   │
│   │   │   ├── students/
│   │   │   │   ├── page.tsx             # List students (org-scoped)
│   │   │   │   └── [studentId]/
│   │   │   │       ├── page.tsx         # Student profile
│   │   │   │       ├── exams/page.tsx   # Student's exam history
│   │   │   │       └── reports/page.tsx # Student performance
│   │   │   │
│   │   │   ├── teachers/
│   │   │   │   ├── page.tsx             # List teachers
│   │   │   │   └── [teacherId]/
│   │   │   │       ├── page.tsx         # Teacher profile
│   │   │   │       └── assignments/page.tsx
│   │   │   │
│   │   │   ├── exams/
│   │   │   │   ├── page.tsx             # Exam templates list
│   │   │   │   ├── new/page.tsx         # Create exam (wizard)
│   │   │   │   └── [examId]/
│   │   │   │       ├── page.tsx         # Exam detail / overview
│   │   │   │       ├── edit/page.tsx    # Edit exam
│   │   │   │       ├── questions/page.tsx
│   │   │   │       ├── assign/page.tsx  # Assign to students
│   │   │   │       ├── sessions/page.tsx # Live & past sessions
│   │   │   │       └── analytics/page.tsx
│   │   │   │
│   │   │   ├── questions/
│   │   │   │   ├── page.tsx             # Question bank
│   │   │   │   ├── new/page.tsx         # Create question (by type)
│   │   │   │   └── [questionId]/
│   │   │   │       ├── page.tsx         # Question detail
│   │   │   │       └── edit/page.tsx
│   │   │   │
│   │   │   ├── evaluations/
│   │   │   │   ├── page.tsx             # Pending evaluations queue
│   │   │   │   └── [sessionId]/
│   │   │   │       └── page.tsx         # Evaluate writing/speaking
│   │   │   │
│   │   │   ├── subscriptions/
│   │   │   │   ├── page.tsx             # Subscription management
│   │   │   │   ├── plans/page.tsx       # Plan catalog (super admin)
│   │   │   │   ├── plans/new/page.tsx   # Create plan
│   │   │   │   └── billing/page.tsx     # Billing history
│   │   │   │
│   │   │   ├── reports/
│   │   │   │   ├── page.tsx             # Reports dashboard
│   │   │   │   ├── performance/page.tsx # Performance analytics
│   │   │   │   ├── band-analysis/page.tsx
│   │   │   │   └── export/page.tsx      # Export reports
│   │   │   │
│   │   │   ├── analytics/               # Super admin only
│   │   │   │   ├── page.tsx             # Platform analytics
│   │   │   │   ├── revenue/page.tsx
│   │   │   │   ├── usage/page.tsx
│   │   │   │   └── growth/page.tsx
│   │   │   │
│   │   │   ├── live-monitor/            # Live exam proctoring
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── notifications/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   └── settings/
│   │   │       ├── page.tsx             # General settings
│   │   │       ├── profile/page.tsx
│   │   │       ├── organization/page.tsx # Org settings
│   │   │       └── integrations/page.tsx
│   │   │
│   │   ├── api/                         # Next.js API routes (BFF proxy)
│   │   │   ├── auth/[...all]/route.ts   # Better Auth handler
│   │   │   └── proxy/[...path]/route.ts # Proxy to Express API
│   │   │
│   │   ├── layout.tsx                   # Root layout
│   │   ├── not-found.tsx
│   │   ├── error.tsx
│   │   └── global-error.tsx
│   │
│   ├── components/
│   │   ├── ui/                          # shadcn/ui components (auto-generated)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── select.tsx
│   │   │   ├── table.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── sheet.tsx
│   │   │   ├── command.tsx
│   │   │   ├── data-table.tsx           # Custom: reusable data table
│   │   │   └── ...
│   │   │
│   │   ├── layout/
│   │   │   ├── sidebar.tsx              # Collapsible sidebar
│   │   │   ├── sidebar-nav.tsx          # Navigation items
│   │   │   ├── topbar.tsx               # Top navigation bar
│   │   │   ├── breadcrumbs.tsx
│   │   │   ├── user-nav.tsx             # User avatar + dropdown
│   │   │   ├── org-switcher.tsx         # Organization switcher
│   │   │   └── mobile-nav.tsx           # Mobile sidebar
│   │   │
│   │   ├── dashboard/
│   │   │   ├── stats-card.tsx           # KPI card with icon
│   │   │   ├── stats-grid.tsx           # Grid of KPI cards
│   │   │   ├── recent-activity.tsx
│   │   │   ├── quick-actions.tsx
│   │   │   └── welcome-banner.tsx
│   │   │
│   │   ├── charts/
│   │   │   ├── band-distribution.tsx    # Bar chart: band score distribution
│   │   │   ├── score-trend.tsx          # Line chart: scores over time
│   │   │   ├── usage-chart.tsx          # Area chart: usage over time
│   │   │   ├── revenue-chart.tsx        # Revenue metrics
│   │   │   └── pie-chart.tsx            # Reusable pie chart
│   │   │
│   │   ├── exam/
│   │   │   ├── exam-card.tsx            # Exam template card
│   │   │   ├── exam-wizard/             # Multi-step exam creation
│   │   │   │   ├── wizard-container.tsx
│   │   │   │   ├── step-basic-info.tsx
│   │   │   │   ├── step-sections.tsx
│   │   │   │   ├── step-questions.tsx
│   │   │   │   ├── step-settings.tsx
│   │   │   │   └── step-review.tsx
│   │   │   ├── question-editor/         # Question creation per type
│   │   │   │   ├── editor-container.tsx
│   │   │   │   ├── listening-editor.tsx
│   │   │   │   ├── reading-editor.tsx
│   │   │   │   ├── writing-editor.tsx
│   │   │   │   └── speaking-editor.tsx
│   │   │   ├── session-monitor.tsx      # Real-time session view
│   │   │   └── evaluation-form.tsx      # Manual grading form
│   │   │
│   │   ├── organization/
│   │   │   ├── org-card.tsx
│   │   │   ├── member-list.tsx
│   │   │   ├── invite-dialog.tsx
│   │   │   └── org-stats.tsx
│   │   │
│   │   ├── subscription/
│   │   │   ├── plan-card.tsx
│   │   │   ├── usage-meter.tsx          # Visual usage bar
│   │   │   ├── billing-history.tsx
│   │   │   └── addon-purchase.tsx
│   │   │
│   │   ├── student/
│   │   │   ├── student-card.tsx
│   │   │   ├── performance-summary.tsx
│   │   │   └── band-radar.tsx           # Radar chart of 4 skills
│   │   │
│   │   └── shared/
│   │       ├── page-header.tsx          # Consistent page title + actions
│   │       ├── empty-state.tsx
│   │       ├── loading-skeleton.tsx
│   │       ├── confirm-dialog.tsx
│   │       ├── search-input.tsx
│   │       ├── filter-bar.tsx
│   │       ├── date-range-picker.tsx
│   │       ├── file-upload.tsx
│   │       ├── audio-player.tsx
│   │       ├── rich-text-editor.tsx
│   │       └── stat-comparison.tsx
│   │
│   ├── lib/
│   │   ├── api.ts                       # API client (fetch wrapper)
│   │   ├── auth.ts                      # Better Auth client setup
│   │   ├── socket.ts                    # Socket.IO client singleton
│   │   ├── utils.ts                     # Utility functions
│   │   ├── constants.ts
│   │   └── hooks/
│   │       ├── use-auth.ts
│   │       ├── use-subscription.ts
│   │       ├── use-socket.ts
│   │       ├── use-debounce.ts
│   │       └── use-media-upload.ts
│   │
│   ├── providers/
│   │   ├── query-provider.tsx           # React Query provider
│   │   ├── auth-provider.tsx            # Auth context
│   │   ├── socket-provider.tsx          # Socket.IO context
│   │   └── theme-provider.tsx           # Dark/light mode
│   │
│   └── types/
│       ├── api.types.ts
│       ├── auth.types.ts
│       ├── exam.types.ts
│       └── organization.types.ts
│
├── public/
│   ├── logo.svg
│   └── favicon.ico
├── tailwind.config.ts
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## 2. Route Structure

### 2.1 Complete Route Map with Access Control

| Route | Page Title | Super Admin | Org Admin | Teacher | Notes |
|---|---|:---:|:---:|:---:|---|
| `/` | Dashboard Overview | ✅ | ✅ | ✅ | Role-specific widgets |
| `/organizations` | All Organizations | ✅ | ❌ | ❌ | Platform-wide |
| `/organizations/new` | Create Organization | ✅ | ❌ | ❌ | |
| `/organizations/[id]` | Organization Detail | ✅ | ✅* | ❌ | *Own org only |
| `/organizations/[id]/members` | Members | ✅ | ✅* | ❌ | |
| `/organizations/[id]/subscription` | Subscription | ✅ | ✅* | ❌ | |
| `/organizations/[id]/settings` | Org Settings | ✅ | ✅* | ❌ | |
| `/organizations/[id]/analytics` | Org Analytics | ✅ | ✅* | ❌ | |
| `/users` | All Users | ✅ | ❌ | ❌ | Platform-wide |
| `/users/[id]` | User Detail | ✅ | ❌ | ❌ | |
| `/students` | Students | ✅ | ✅ | ✅ | Org-scoped for admin/teacher |
| `/students/[id]` | Student Profile | ✅ | ✅ | ✅* | *Only assigned students |
| `/students/[id]/exams` | Student Exams | ✅ | ✅ | ✅* | |
| `/students/[id]/reports` | Student Reports | ✅ | ✅ | ✅* | |
| `/teachers` | Teachers | ✅ | ✅ | ❌ | Org-scoped |
| `/teachers/[id]` | Teacher Profile | ✅ | ✅ | ❌ | |
| `/exams` | Exam Templates | ✅ | ✅ | ✅ | Teachers see assigned only |
| `/exams/new` | Create Exam | ✅ | ✅ | ✅ | |
| `/exams/[id]` | Exam Detail | ✅ | ✅ | ✅ | |
| `/exams/[id]/edit` | Edit Exam | ✅ | ✅ | ✅ | Owner/admin only |
| `/exams/[id]/questions` | Exam Questions | ✅ | ✅ | ✅ | |
| `/exams/[id]/assign` | Assign Exam | ✅ | ✅ | ❌ | |
| `/exams/[id]/sessions` | Exam Sessions | ✅ | ✅ | ✅ | |
| `/exams/[id]/analytics` | Exam Analytics | ✅ | ✅ | ✅ | |
| `/questions` | Question Bank | ✅ | ✅ | ✅ | |
| `/questions/new` | Create Question | ✅ | ✅ | ✅ | |
| `/questions/[id]` | Question Detail | ✅ | ✅ | ✅ | |
| `/evaluations` | Pending Evaluations | ✅ | ✅ | ✅ | Teachers see own queue |
| `/evaluations/[sessionId]` | Evaluate Session | ✅ | ✅ | ✅ | |
| `/subscriptions` | My Subscription | ❌ | ✅ | ❌ | |
| `/subscriptions/plans` | Manage Plans | ✅ | ❌ | ❌ | Platform-wide |
| `/subscriptions/billing` | Billing History | ✅ | ✅ | ❌ | |
| `/reports` | Reports Hub | ✅ | ✅ | ✅ | Role-specific |
| `/reports/performance` | Performance | ✅ | ✅ | ✅ | |
| `/reports/band-analysis` | Band Analysis | ✅ | ✅ | ✅ | |
| `/analytics` | Platform Analytics | ✅ | ❌ | ❌ | |
| `/analytics/revenue` | Revenue | ✅ | ❌ | ❌ | |
| `/analytics/usage` | Platform Usage | ✅ | ❌ | ❌ | |
| `/live-monitor` | Live Exam Monitor | ✅ | ✅ | ✅ | Real-time proctoring |
| `/notifications` | Notifications | ✅ | ✅ | ✅ | |
| `/settings` | Settings | ✅ | ✅ | ✅ | |
| `/settings/profile` | My Profile | ✅ | ✅ | ✅ | |
| `/settings/organization` | Org Settings | ✅ | ✅ | ❌ | |

---

## 3. Component / Module Breakdown

### 3.1 Page-Level Components (by Role)

#### Super Admin Dashboard

```typescript
// app/(dashboard)/page.tsx — Super Admin View

export default function Dashboard() {
  return (
    <>
      <WelcomeBanner />
      
      {/* KPI Stats */}
      <StatsGrid>
        <StatsCard title="Total Organizations" value={42} icon={Building2} trend={+5} />
        <StatsCard title="Active Students" value={3420} icon={Users} trend={+120} />
        <StatsCard title="Monthly Revenue" value="৳425,000" icon={DollarSign} trend={+8} />
        <StatsCard title="Active Exams" value={156} icon={FileText} trend={+12} />
      </StatsGrid>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-6">
        <RevenueChart period="30d" />
        <UsageChart metric="exam_sessions" />
      </div>

      {/* Activity */}
      <div className="grid grid-cols-2 gap-6">
        <RecentOrganizations limit={5} />
        <RecentActivity limit={10} />
      </div>
    </>
  );
}
```

#### Organization Admin Dashboard

```typescript
// app/(dashboard)/page.tsx — Org Admin View

export default function OrgDashboard() {
  return (
    <>
      <WelcomeBanner />
      
      <StatsGrid>
        <StatsCard title="Students" value="420/1000" icon={Users} />
        <StatsCard title="Teachers" value="8/10" icon={GraduationCap} />
        <StatsCard title="Active Exams" value={24} icon={FileText} />
        <StatsCard title="AI Credits" value="350/2000" icon={Cpu} />
      </StatsGrid>

      {/* Subscription Usage */}
      <SubscriptionUsageOverview />

      <div className="grid grid-cols-2 gap-6">
        <BandDistributionChart />
        <ScoreTrendChart />
      </div>

      {/* Pending items */}
      <div className="grid grid-cols-2 gap-6">
        <PendingEvaluations limit={5} />
        <UpcomingExams limit={5} />
      </div>
    </>
  );
}
```

#### Teacher Dashboard

```typescript
// app/(dashboard)/page.tsx — Teacher View

export default function TeacherDashboard() {
  return (
    <>
      <WelcomeBanner />
      
      <StatsGrid>
        <StatsCard title="My Students" value={45} icon={Users} />
        <StatsCard title="Pending Reviews" value={12} icon={ClipboardCheck} />
        <StatsCard title="Exams Created" value={8} icon={FileText} />
        <StatsCard title="Avg Band Score" value="6.5" icon={TrendingUp} />
      </StatsGrid>

      {/* Evaluation Queue */}
      <PendingEvaluationQueue />

      {/* Student Performance Overview */}
      <TopStudentsPerformance />
      
      {/* Recent Exam Results */}
      <RecentExamResults />
    </>
  );
}
```

### 3.2 Shared Components

#### Data Table (Reusable)

```typescript
// components/ui/data-table.tsx
// Built on TanStack Table

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  searchKey?: string;
  searchPlaceholder?: string;
  filters?: FilterConfig[];
  pagination?: boolean;
  pageSize?: number;
  toolbar?: React.ReactNode;
  isLoading?: boolean;
  onRowClick?: (row: T) => void;
}

// Usage:
<DataTable
  columns={studentColumns}
  data={students}
  searchKey="name"
  searchPlaceholder="Search students..."
  filters={[
    { key: "status", label: "Status", options: ["active", "suspended"] },
    { key: "role", label: "Role", options: ["student", "teacher"] },
  ]}
  pagination
  pageSize={20}
/>
```

#### Page Header (Consistent)

```typescript
// components/shared/page-header.tsx

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  breadcrumbs?: BreadcrumbItem[];
}

// Usage:
<PageHeader
  title="Students"
  description="Manage your organization's students"
  actions={
    <>
      <Button variant="outline" onClick={exportCSV}>Export</Button>
      <Button onClick={openInviteDialog}>
        <Plus className="mr-2 h-4 w-4" />
        Add Student
      </Button>
    </>
  }
/>
```

### 3.3 Domain-Specific Components

#### Exam Wizard (Multi-Step)

```
┌─────────────────────────────────────────────────┐
│  Create New Exam                                │
│                                                 │
│  ① Basic Info ─ ② Sections ─ ③ Questions ─     │
│  ④ Settings ─ ⑤ Review & Publish               │
│                                                 │
│  ┌─────────────────────────────────────────┐   │
│  │  Step 1: Basic Information              │   │
│  │                                         │   │
│  │  Title: [________________]              │   │
│  │  Type:  [Full Test      ▼]              │   │
│  │  Description: [________________]        │   │
│  │  Available From: [📅 Date Picker]       │   │
│  │  Available Until: [📅 Date Picker]      │   │
│  │                                         │   │
│  │         [Back]  [Next: Sections →]      │   │
│  └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

#### Evaluation Form (Writing)

```
┌─────────────────────────────────────────────────────────────┐
│  Evaluate Writing — Student: John Doe                       │
│  Exam: Full IELTS Mock Test #12 — Task 2                    │
│                                                             │
│  ┌────────────────────┐  ┌──────────────────────────────┐  │
│  │  Student Response   │  │  Evaluation                  │  │
│  │                     │  │                              │  │
│  │  "Education is..."  │  │  Task Achievement   [7 ▼]    │  │
│  │  (342 words)        │  │  Coherence/Cohesion [6.5 ▼]  │  │
│  │                     │  │  Lexical Resource   [7 ▼]    │  │
│  │                     │  │  Grammar Range      [6 ▼]    │  │
│  │                     │  │                              │  │
│  │                     │  │  Band Score: 6.5             │  │
│  │                     │  │                              │  │
│  │                     │  │  Feedback:                   │  │
│  │                     │  │  [Rich text editor........]  │  │
│  │                     │  │                              │  │
│  │                     │  │  [Use AI ✨] [Save Draft]    │  │
│  │                     │  │  [Submit Evaluation →]       │  │
│  └────────────────────┘  └──────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

#### Live Exam Monitor

```
┌──────────────────────────────────────────────────────────────┐
│  Live Exam Monitor                              🟢 12 Active │
│                                                              │
│  Exam: Full IELTS Mock Test #12                             │
│  Started: 2:00 PM  |  Duration: 2h 40m  |  Remaining: 1h   │
│                                                              │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ Student          │ Section    │ Time    │ Status      │  │
│  ├───────────────────┼────────────┼─────────┼────────────┤  │
│  │ 🟢 John Doe      │ Listening  │ 18:32   │ Active     │  │
│  │ 🟡 Jane Smith    │ Reading    │ 42:15   │ 1 Tab Switch│  │
│  │ 🔴 Bob Wilson    │ Reading    │ 35:00   │ 3 Tab Sw!  │  │
│  │ 🟢 Alice Brown   │ Writing    │ 12:45   │ Active     │  │
│  │ ⚫ Tom Davis     │ --         │ --      │ Disconnected│  │
│  └───────────────────────────────────────────────────────┘  │
│                                                              │
│  ⚠️ Alert: Bob Wilson exceeded tab switch limit (3/3)       │
│  ⚠️ Alert: Tom Davis disconnected 45s ago                   │
└──────────────────────────────────────────────────────────────┘
```

---

## 4. Role-Based UI Access Design

### 4.1 Sidebar Navigation (Per Role)

```typescript
// components/layout/sidebar-nav.tsx

const navigationConfig: Record<string, NavItem[]> = {
  SUPER_ADMIN: [
    { title: "Dashboard", href: "/", icon: LayoutDashboard },
    { title: "Organizations", href: "/organizations", icon: Building2 },
    { title: "Users", href: "/users", icon: Users },
    { title: "Students", href: "/students", icon: GraduationCap },
    {
      title: "Exams",
      icon: FileText,
      children: [
        { title: "Templates", href: "/exams" },
        { title: "Question Bank", href: "/questions" },
        { title: "Live Monitor", href: "/live-monitor" },
      ],
    },
    { title: "Evaluations", href: "/evaluations", icon: ClipboardCheck,
      badge: pendingCount },
    {
      title: "Subscriptions",
      icon: CreditCard,
      children: [
        { title: "Plans", href: "/subscriptions/plans" },
        { title: "Billing", href: "/subscriptions/billing" },
      ],
    },
    { title: "Reports", href: "/reports", icon: BarChart3 },
    {
      title: "Analytics",
      icon: TrendingUp,
      children: [
        { title: "Overview", href: "/analytics" },
        { title: "Revenue", href: "/analytics/revenue" },
        { title: "Usage", href: "/analytics/usage" },
        { title: "Growth", href: "/analytics/growth" },
      ],
    },
    { title: "Notifications", href: "/notifications", icon: Bell,
      badge: unreadCount },
    { title: "Settings", href: "/settings", icon: Settings },
  ],

  ORG_ADMIN: [
    { title: "Dashboard", href: "/", icon: LayoutDashboard },
    { title: "Students", href: "/students", icon: GraduationCap },
    { title: "Teachers", href: "/teachers", icon: Users },
    {
      title: "Exams",
      icon: FileText,
      children: [
        { title: "Templates", href: "/exams" },
        { title: "Question Bank", href: "/questions" },
        { title: "Live Monitor", href: "/live-monitor" },
      ],
    },
    { title: "Evaluations", href: "/evaluations", icon: ClipboardCheck,
      badge: pendingCount },
    { title: "Subscription", href: "/subscriptions", icon: CreditCard },
    { title: "Reports", href: "/reports", icon: BarChart3 },
    { title: "Notifications", href: "/notifications", icon: Bell },
    { title: "Settings", href: "/settings", icon: Settings },
  ],

  TEACHER: [
    { title: "Dashboard", href: "/", icon: LayoutDashboard },
    { title: "My Students", href: "/students", icon: GraduationCap },
    {
      title: "Exams",
      icon: FileText,
      children: [
        { title: "Templates", href: "/exams" },
        { title: "Question Bank", href: "/questions" },
        { title: "Live Monitor", href: "/live-monitor" },
      ],
    },
    { title: "Evaluations", href: "/evaluations", icon: ClipboardCheck,
      badge: pendingCount },
    { title: "Reports", href: "/reports", icon: BarChart3 },
    { title: "Notifications", href: "/notifications", icon: Bell },
    { title: "Settings", href: "/settings/profile", icon: Settings },
  ],
};
```

### 4.2 Route Protection (Server-Side Middleware)

```typescript
// middleware.ts (Next.js Middleware)

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

const ROUTE_PERMISSIONS: Record<string, string[]> = {
  "/organizations":         ["SUPER_ADMIN"],
  "/users":                 ["SUPER_ADMIN"],
  "/analytics":             ["SUPER_ADMIN"],
  "/analytics/revenue":     ["SUPER_ADMIN"],
  "/subscriptions/plans":   ["SUPER_ADMIN"],
  "/teachers":              ["SUPER_ADMIN", "ORG_ADMIN"],
  "/students":              ["SUPER_ADMIN", "ORG_ADMIN", "TEACHER"],
  "/exams":                 ["SUPER_ADMIN", "ORG_ADMIN", "TEACHER"],
  "/evaluations":           ["SUPER_ADMIN", "ORG_ADMIN", "TEACHER"],
  "/reports":               ["SUPER_ADMIN", "ORG_ADMIN", "TEACHER"],
};

export async function middleware(req: NextRequest) {
  const session = await getSession(req);

  // Redirect to login if not authenticated
  if (!session) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Check route permissions
  const pathname = req.nextUrl.pathname;
  for (const [route, roles] of Object.entries(ROUTE_PERMISSIONS)) {
    if (pathname.startsWith(route)) {
      const userRole = getUserEffectiveRole(session.user);
      if (!roles.includes(userRole)) {
        return NextResponse.redirect(new URL("/", req.url));
      }
      break;
    }
  }

  return NextResponse.next();
}

function getUserEffectiveRole(user: any): string {
  if (user.globalRole === "SUPER_ADMIN") return "SUPER_ADMIN";
  if (user.orgRole === "ADMIN") return "ORG_ADMIN";
  if (user.orgRole === "TEACHER") return "TEACHER";
  return "STUDENT";
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|login|register).*)"],
};
```

### 4.3 Client-Side Conditional Rendering

```typescript
// lib/hooks/use-auth.ts

export function useAuth() {
  const session = useSession();
  
  return {
    user: session?.user,
    role: getEffectiveRole(session?.user),
    
    // Convenience checks
    isSuperAdmin: session?.user?.globalRole === "SUPER_ADMIN",
    isOrgAdmin: session?.user?.orgRole === "ADMIN",
    isTeacher: session?.user?.orgRole === "TEACHER",
    
    // Permission check
    can: (permission: string) => hasPermission(session?.user, permission),
    
    // Organization context
    organizationId: session?.user?.organizationId,
    organization: session?.user?.organization,
  };
}

// Usage in components:
function ExamActions({ examId }) {
  const { can, isTeacher } = useAuth();
  
  return (
    <div>
      {can("exam:edit") && <Button>Edit Exam</Button>}
      {can("exam:assign") && <Button>Assign Students</Button>}
      {can("exam:delete") && <Button variant="destructive">Delete</Button>}
      {isTeacher && <Button>View My Students</Button>}
    </div>
  );
}
```

---

## 5. Data Flow and API Integration

### 5.1 API Client Architecture

```typescript
// lib/api.ts

class ApiClient {
  private baseUrl: string;
  
  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";
  }

  private async request<T>(
    method: string,
    path: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      body: options?.body ? JSON.stringify(options.body) : undefined,
      credentials: "include", // Send cookies for Better Auth
    });

    if (!response.ok) {
      const error = await response.json();
      throw new ApiError(response.status, error.message, error.code);
    }

    return response.json();
  }

  // Typed API methods
  organizations = {
    list: (params?: ListParams) => 
      this.request<Organization[]>("GET", `/organizations?${qs(params)}`),
    get: (id: string) => 
      this.request<Organization>("GET", `/organizations/${id}`),
    create: (data: CreateOrgInput) => 
      this.request<Organization>("POST", "/organizations", { body: data }),
    update: (id: string, data: UpdateOrgInput) => 
      this.request<Organization>("PATCH", `/organizations/${id}`, { body: data }),
  };

  exams = {
    list: (params?: ListParams) => 
      this.request<ExamTemplate[]>("GET", `/exams?${qs(params)}`),
    get: (id: string) => 
      this.request<ExamTemplate>("GET", `/exams/${id}`),
    create: (data: CreateExamInput) => 
      this.request<ExamTemplate>("POST", "/exams", { body: data }),
    publish: (id: string) => 
      this.request<ExamTemplate>("POST", `/exams/${id}/publish`),
  };

  evaluations = {
    getPending: () => 
      this.request<Evaluation[]>("GET", "/evaluations/pending"),
    evaluate: (sessionId: string, data: EvaluationInput) =>
      this.request<Evaluation>("POST", `/evaluations/${sessionId}/evaluate`, { body: data }),
    triggerAI: (sessionId: string) =>
      this.request<Evaluation>("POST", `/evaluations/${sessionId}/ai`),
  };

  // ... more modules
}

export const api = new ApiClient();
```

### 5.2 React Query Integration

```typescript
// Example: Students list page with React Query

// hooks/use-students.ts
export function useStudents(params?: StudentListParams) {
  return useQuery({
    queryKey: ["students", params],
    queryFn: () => api.students.list(params),
    staleTime: 30_000,
  });
}

export function useCreateStudent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.students.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student added successfully");
    },
    onError: (err: ApiError) => {
      if (err.code === "QUOTA_EXCEEDED") {
        toast.error("Student limit reached. Please upgrade your plan.");
      } else {
        toast.error(err.message);
      }
    },
  });
}

// Usage in page
export default function StudentsPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useStudents({ search });
  const createStudent = useCreateStudent();

  return (
    <>
      <PageHeader
        title="Students"
        actions={<Button onClick={() => setDialogOpen(true)}>Add Student</Button>}
      />
      <DataTable
        columns={studentColumns}
        data={data?.data ?? []}
        isLoading={isLoading}
        searchKey="name"
      />
    </>
  );
}
```

### 5.3 Server Actions (Next.js)

```typescript
// app/(dashboard)/evaluations/[sessionId]/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import { api } from "@/lib/api";

export async function submitEvaluation(sessionId: string, data: EvaluationInput) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  await api.evaluations.evaluate(sessionId, data);
  
  revalidatePath("/evaluations");
  revalidatePath(`/evaluations/${sessionId}`);
}

export async function triggerAIEvaluation(sessionId: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  const result = await api.evaluations.triggerAI(sessionId);
  
  revalidatePath(`/evaluations/${sessionId}`);
  return result;
}
```

### 5.4 Real-Time Data (Socket.IO)

```typescript
// providers/socket-provider.tsx

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!user) return;

    const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL!, {
      auth: { token: user.sessionToken },
      transports: ["websocket"],
    });

    setSocket(newSocket);
    return () => { newSocket.disconnect(); };
  }, [user]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
}

// hooks/use-live-monitor.ts
export function useLiveExamMonitor(examId: string) {
  const socket = useSocket();
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [alerts, setAlerts] = useState<ProctorAlert[]>([]);

  useEffect(() => {
    if (!socket) return;

    const dashboard = socket.io.of("/dashboard");

    dashboard.on("dashboard:exam:live", (data) => {
      setSessions(data.sessions);
    });

    dashboard.on("proctor:alert", (alert) => {
      setAlerts((prev) => [alert, ...prev]);
      toast.warning(`⚠️ ${alert.userName}: ${alert.event}`);
    });

    dashboard.emit("dashboard:subscribe", { examId });

    return () => {
      dashboard.emit("dashboard:unsubscribe", { examId });
    };
  }, [socket, examId]);

  return { sessions, alerts };
}
```

### 5.5 Data Flow Diagram

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Next.js    │     │   Express    │     │   Database   │
│   Frontend   │     │   API        │     │   Layer      │
│              │     │              │     │              │
│ ┌──────────┐ │     │ ┌──────────┐ │     │ ┌──────────┐ │
│ │ Server   │─┼────>│ │ REST API │─┼────>│ │ Prisma   │ │
│ │ Component│ │     │ │          │ │     │ │ (PG)     │ │
│ └──────────┘ │     │ └──────────┘ │     │ └──────────┘ │
│              │     │              │     │              │
│ ┌──────────┐ │     │ ┌──────────┐ │     │ ┌──────────┐ │
│ │ Client   │─┼────>│ │ REST API │─┼────>│ │ Mongoose │ │
│ │ Component│ │     │ │ (React   │ │     │ │ (MongoDB)│ │
│ │ (React   │ │     │ │  Query)  │ │     │ └──────────┘ │
│ │  Query)  │ │     │ └──────────┘ │     │              │
│ └──────────┘ │     │              │     │ ┌──────────┐ │
│              │     │ ┌──────────┐ │     │ │ Redis    │ │
│ ┌──────────┐ │     │ │ Socket   │ │     │ │ (Cache)  │ │
│ │ Socket.IO│─┼────>│ │ .IO      │─┼────>│ │          │ │
│ │ Client   │ │     │ │ Server   │ │     │ └──────────┘ │
│ └──────────┘ │     │ └──────────┘ │     │              │
│              │     │              │     │              │
│ ┌──────────┐ │     │ ┌──────────┐ │     │              │
│ │ Server   │─┼────>│ │ Server   │ │     │              │
│ │ Actions  │ │     │ │ Actions  │ │     │              │
│ └──────────┘ │     │ └──────────┘ │     │              │
└──────────────┘     └──────────────┘     └──────────────┘
```

---

## 6. Key Dashboard Page Wireframes

### 6.1 Organization Detail Page

```
┌──────────────────────────────────────────────────────────┐
│  🏢 ABC Coaching Center                    [Edit] [⚙️]  │
│  Status: 🟢 Active  •  Plan: Pro  •  Since: Jan 2026   │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌──────┐ │
│  │ Students   │ │ Teachers   │ │ Mock Tests │ │ AI   │ │
│  │ 420/1000   │ │ 8/10       │ │ 120/500    │ │350/  │ │
│  │ ████████░░ │ │ ████████░░ │ │ ███░░░░░░░ │ │2000  │ │
│  │ 42%        │ │ 80%        │ │ 24%        │ │17.5% │ │
│  └────────────┘ └────────────┘ └────────────┘ └──────┘ │
│                                                          │
│  ┌──────────────────────────────────────────────────────┐│
│  │  Tabs: [Members] [Exams] [Reports] [Billing]        ││
│  │                                                      ││
│  │  Members (428)                    [Invite +]         ││
│  │  ┌──────────┬──────┬────────┬──────────────────┐    ││
│  │  │ Name     │ Role │ Status │ Actions          │    ││
│  │  ├──────────┼──────┼────────┼──────────────────┤    ││
│  │  │ John D.  │ Admin│ Active │ [Edit] [Remove]  │    ││
│  │  │ Jane S.  │ Tchr │ Active │ [Edit] [Remove]  │    ││
│  │  │ Bob W.   │ Stud │ Active │ [View] [Suspend] │    ││
│  │  └──────────┴──────┴────────┴──────────────────┘    ││
│  └──────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────┘
```

### 6.2 Student Performance Report

```
┌──────────────────────────────────────────────────────────┐
│  📊 Performance Report — John Doe                       │
│  Organization: ABC Coaching  •  12 tests completed      │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  Overall Band: 6.5  (↑ from 5.5 three months ago)       │
│                                                          │
│  ┌──────────────────┐  ┌──────────────────────────────┐ │
│  │  Radar Chart      │  │  Band Trend (Line Chart)    │ │
│  │                   │  │                              │ │
│  │  Listening: 7.0   │  │  7.0 ─────────•             │ │
│  │  Reading:   6.5   │  │  6.5 ────•                   │ │
│  │  Writing:   6.0   │  │  6.0 •                       │ │
│  │  Speaking:  6.5   │  │  5.5•                        │ │
│  │                   │  │     Jan  Feb  Mar  Apr       │ │
│  └──────────────────┘  └──────────────────────────────┘ │
│                                                          │
│  Section Breakdown                                       │
│  ┌──────────┬──────┬──────┬──────┬──────┐              │
│  │ Test     │ L    │ R    │ W    │ S    │              │
│  ├──────────┼──────┼──────┼──────┼──────┤              │
│  │ Test #12 │ 7.0  │ 6.5  │ 6.0  │ 7.0  │              │
│  │ Test #11 │ 6.5  │ 6.0  │ 5.5  │ 6.5  │              │
│  │ Test #10 │ 6.0  │ 6.5  │ 6.0  │ 6.0  │              │
│  └──────────┴──────┴──────┴──────┴──────┘              │
│                                                          │
│  Strengths: Listening, Speaking                         │
│  Weaknesses: Writing (Task Achievement)                 │
│  Recommendation: Focus on essay structure & planning    │
│                                                          │
│  [Download PDF Report]  [Share with Student]            │
└──────────────────────────────────────────────────────────┘
```

---

## Summary

This admin dashboard design provides:

1. **Role-specific experiences** — Each role sees only what they need
2. **Consistent UI patterns** — shadcn/ui + reusable components
3. **Real-time monitoring** — Socket.IO for live exam proctoring
4. **Scalable data fetching** — React Query with server-side rendering
5. **Comprehensive analytics** — Charts for every metric that matters
6. **Multi-tenant awareness** — Organization context throughout
7. **Subscription visibility** — Usage meters and quota warnings
8. **Efficient evaluation workflow** — Streamlined writing/speaking grading
