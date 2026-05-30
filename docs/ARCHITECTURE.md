# ARCHITECTURE.md
> Freelance Marketplace — Next.js + PostgreSQL Rebuild
> Migrated from: `Sanju2op/upwork_clone` (MERN stack, plain-text passwords, copy-paste country lists)
> Goal: Same product concept — cleaner, typed, deployable, extensible.

---

## 1. High-Level Overview

```
┌──────────────────────────────────────────────────────────────────────┐
│                          Browser / Client                            │
│                  Next.js App Router (React 19)                       │
│   Server Components (default) + Client Components (when needed)      │
│   Zustand (UI state) · TanStack Query (server cache) · next-themes   │
└──────────────────────────────┬───────────────────────────────────────┘
                               │ Server Actions / fetch
┌──────────────────────────────▼───────────────────────────────────────┐
│                        Next.js API Layer                             │
│            Route Handlers  +  Server Actions (all mutations)         │
│            Custom JWT Auth  ·  jose (sign/verify)  ·  bcryptjs       │
│            JWT in httpOnly cookie — NEVER localStorage               │
└──────────────────────────────┬───────────────────────────────────────┘
                               │ Prisma ORM
┌──────────────────────────────▼───────────────────────────────────────┐
│                 PostgreSQL (Neon — free serverless)                  │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 2. What the Old Project Did (Feature Reference)

Before building, understand what exists. The rebuild keeps every real feature but improves the code quality.

### Auth flow (old → new)
| Old | New |
|---|---|
| Step 1: pick role (client/freelancer) | ✅ Keep — UX is good |
| Step 2: email verification via nodemailer | ✅ Keep — use Resend instead |
| Step 3: signup form | ✅ Keep |
| Plain-text password stored in MongoDB | ❌ Fix — bcryptjs hash (cost 12) |
| Express session in MongoDB | ❌ Replace — custom JWT in httpOnly cookie |

### Client Dashboard tabs (old `step` state → new proper routes)
| Old step | New route |
|---|---|
| Step 1: Profile view/edit | `/settings` |
| Step 2: Post a Job | `/jobs/post` |
| Step 3: My Jobs (edit/delete) | `/jobs` |
| Step 4: Job Proposals (per job, accept/reject) | `/jobs/[id]` |
| Step 5: Accepted Proposals / Hired Freelancers | `/contracts` |

### Freelancer Dashboard tabs
| Old step | New route |
|---|---|
| Profile view/edit | `/settings` |
| My Proposals (filter by status, withdraw) | `/proposals` |
| Active Jobs (dual completion confirm) | `/contracts` |

### Public pages
| Old route | New route | Notes |
|---|---|---|
| `/freelance-jobs` | `/jobs` | Browse all open jobs + filters + submit proposal |
| `/talent-marketplace` | `/freelancers` | Browse freelancers, search by skills/name |
| `/admin` | `/admin/login` | Admin panel — separate layout |
| `/admin/dashboard` | `/admin/dashboard` | Metrics + manage users/jobs/proposals/categories |

### Key flows to preserve exactly
1. **Categories → Subcategories → Skills hierarchy** (admin-managed, freelancers browse jobs by it)
2. **Dual job completion** — client confirms AND freelancer confirms → job closes (smart feature)
3. **Contract creation** on proposal accept → email both parties
4. **Proposal email notifications** — accepted/rejected emails
5. **Talent marketplace contact** — client messages freelancer via email

---

## 3. Project Directory Structure

```
/
├── app/
│   ├── (auth)/                         # No navbar — role select, verify, register, login
│   │   ├── layout.tsx
│   │   ├── register/
│   │   │   └── page.tsx                # Multi-step: role → verify email → fill form
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── forgot-password/
│   │       └── page.tsx
│   │
│   ├── (main)/                         # Authenticated — sidebar + navbar
│   │   ├── layout.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── jobs/
│   │   │   ├── page.tsx                # CLIENT: my jobs | FREELANCER: browse jobs
│   │   │   ├── post/page.tsx           # CLIENT ONLY
│   │   │   └── [id]/
│   │   │       ├── page.tsx            # Job detail + proposals (client) or apply (freelancer)
│   │   │       └── edit/page.tsx       # CLIENT ONLY
│   │   ├── proposals/
│   │   │   ├── page.tsx                # FREELANCER: my proposals with status filter
│   │   │   └── [id]/page.tsx
│   │   ├── contracts/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx           # Dual completion confirm buttons
│   │   ├── freelancers/
│   │   │   └── page.tsx                # Talent marketplace (replaces /talent-marketplace)
│   │   ├── messages/
│   │   │   ├── page.tsx
│   │   │   └── [conversationId]/page.tsx
│   │   ├── profile/
│   │   │   └── [userId]/page.tsx       # Public profile
│   │   └── settings/page.tsx           # Own profile edit
│   │
│   ├── (admin)/                        # Admin — completely separate layout
│   │   ├── layout.tsx                  # No main app sidebar
│   │   ├── login/page.tsx
│   │   └── dashboard/
│   │       ├── page.tsx                # Metrics overview
│   │       ├── users/page.tsx          # Manage users
│   │       ├── jobs/page.tsx           # Manage jobs
│   │       ├── proposals/page.tsx      # Manage proposals
│   │       └── categories/page.tsx     # Manage category tree
│   │
│   ├── api/
│   │   ├── auth/
│   │   │   ├── register/route.ts
│   │   │   ├── login/route.ts
│   │   │   └── logout/route.ts
│   │   └── uploadthing/route.ts
│   │
│   ├── layout.tsx                      # Root: fonts, ThemeProvider, Toaster, QueryProvider
│   ├── not-found.tsx
│   ├── error.tsx
│   └── globals.css
│
├── components/
│   ├── ui/                             # shadcn/ui — never edit manually
│   │
│   ├── providers/                      # React context providers (Client Components)
│   │   └── QueryProvider.tsx           # TanStack Query client wrapper
│   │
│   ├── shared/                         # Used in 2+ feature areas
│   │   ├── Avatar.tsx
│   │   ├── TagInput.tsx                # Replaces react-tag-input
│   │   ├── StatusBadge.tsx             # Proposal/Job/Contract status badges
│   │   ├── EmptyState.tsx
│   │   ├── ConfirmDialog.tsx           # Replaces window.confirm()
│   │   ├── PageHeader.tsx
│   │   ├── ThemeToggle.tsx             # Dark/light mode switch
│   │   └── SkillBadge.tsx
│   │
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Sidebar.tsx                 # Role-aware nav items
│   │   ├── MobileSidebar.tsx           # Sheet/drawer on mobile
│   │   └── AdminLayout.tsx
│   │
│   ├── auth/
│   │   ├── RoleSelect.tsx              # Step 1 of registration
│   │   ├── EmailVerifyForm.tsx         # Step 2
│   │   └── RegisterForm.tsx            # Step 3 (role-aware fields)
│   │
│   ├── dashboard/
│   │   ├── StatCard.tsx
│   │   └── ActivityFeed.tsx
│   │
│   ├── jobs/
│   │   ├── JobCard.tsx
│   │   ├── JobList.tsx
│   │   ├── JobFilters.tsx              # Category/subcategory/skills/budget filters
│   │   └── JobPostForm.tsx             # Category → subcategory → skills hierarchy
│   │
│   ├── proposals/
│   │   ├── ProposalCard.tsx
│   │   ├── ProposalForm.tsx
│   │   ├── ProposalList.tsx
│   │   └── ProposalStatusFilter.tsx    # All/Pending/Accepted/Rejected/Withdrawn tabs
│   │
│   ├── contracts/
│   │   ├── ContractCard.tsx
│   │   └── CompletionConfirm.tsx       # Dual-confirm completion UI
│   │
│   ├── freelancers/
│   │   ├── FreelancerCard.tsx          # Talent marketplace card
│   │   ├── FreelancerList.tsx
│   │   └── ContactDialog.tsx          # Replaces window.prompt() for message
│   │
│   ├── messages/
│   │   ├── ConversationList.tsx
│   │   ├── MessageThread.tsx
│   │   └── MessageInput.tsx
│   │
│   └── profile/
│       ├── ProfileHeader.tsx
│       ├── ProfileEditForm.tsx
│       ├── ExperienceItem.tsx
│       └── EducationItem.tsx
│
├── lib/
│   ├── db.ts                           # Prisma client singleton
│   ├── uploadthing.ts
│   ├── email.ts                        # Resend helpers
│   ├── constants/
│   │   └── countries.ts                # ONE source of truth — replaces 5x copy-paste
│   │
│   ├── auth/
│   │   ├── jwt.ts                      # jose sign/verify
│   │   ├── password.ts                 # bcryptjs hash/compare
│   │   └── session.ts                  # getSession() → reads cookie
│   │
│   ├── validations/
│   │   ├── auth.ts
│   │   ├── job.ts
│   │   ├── proposal.ts
│   │   ├── profile.ts
│   │   └── category.ts
│   │
│   ├── actions/
│   │   ├── auth.actions.ts
│   │   ├── job.actions.ts
│   │   ├── proposal.actions.ts
│   │   ├── contract.actions.ts
│   │   ├── message.actions.ts
│   │   ├── profile.actions.ts
│   │   └── admin.actions.ts
│   │
│   └── utils.ts                        # cn(), formatCurrency(), formatDate(), timeAgo()
│
├── store/
│   ├── useAuthStore.ts                 # user display object, setUser, clearUser
│   ├── useUIStore.ts                   # sidebarOpen, activeModal
│   └── useMessageStore.ts             # unreadCount, activeConversationId
│
├── hooks/
│   ├── useDebounce.ts
│   ├── useCurrentUser.ts
│   └── useMediaQuery.ts
│
├── types/
│   └── index.ts                        # Prisma payload types
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── public/
├── middleware.ts                        # JWT check — protect (main) and (admin) routes
├── env.ts
├── .env.local
└── .env.example
```

---

## 4. Tech Stack

### Frontend

| Package | Purpose | Free? |
|---|---|---|
| `next@16.2.6` | App Router, Server Actions, streaming | ✅ MIT |
| `react@19` | UI runtime | ✅ MIT |
| `tailwindcss@4.2.0` | Utility-first CSS — replaces Bootstrap | ✅ MIT |
| `@tailwindcss/postcss@4.2.0` | PostCSS plugin for Tailwind v4 (replaces `tailwindcss` in postcss.config) | ✅ MIT |
| `tw-animate-css@1.3.3` | Animation utilities for Tailwind v4 (imported in globals.css) | ✅ MIT |
| `shadcn/ui` | Components on Radix UI | ✅ MIT |
| `zustand@5` (persist middleware) | UI state (sidebar, user display, modals) | ✅ MIT |
| `@tanstack/react-query@5` | Server state caching | ✅ MIT |
| `react-hook-form@7` | Form management | ✅ MIT |
| `zod@3` | Validation (shared client + server) | ✅ MIT |
| `@hookform/resolvers` | Zod ↔ react-hook-form bridge | ✅ MIT |
| `next-themes` | Dark/light mode — system preference aware | ✅ MIT |
| `nuqs@2` | URL-synced filter state | ✅ MIT |
| `sonner` | Toasts — replaces `alert()` | ✅ MIT |
| `lucide-react` | Icons — replaces bootstrap-icons | ✅ ISC |
| `recharts@2.15.0` | Charts in admin dashboard | ✅ MIT |
| `input-otp@1.4.2` | OTP input boxes for email verification | ✅ MIT |

### Backend

| Package | Purpose | Free? |
|---|---|---|
| `jose` | JWT sign/verify (Web Crypto — Edge safe) | ✅ MIT |
| `bcryptjs` | Password hashing — **replaces plain-text passwords** | ✅ MIT |
| `prisma` + `@prisma/client` | ORM + type-safe queries | ✅ Apache 2.0 |
| `uploadthing` + `@uploadthing/react` | Cloud file uploads — replaces Multer | ✅ Free 2GB |
| `resend` | Email — replaces Nodemailer | ✅ Free 3k/mo |
| `@t3-oss/env-nextjs` | Type-safe env vars | ✅ MIT |

### Infrastructure (₹0/month)

| Service | Use | Free Limit |
|---|---|---|
| Neon | PostgreSQL | 0.5 GB |
| Vercel | Hosting + deploys | 100 GB bandwidth |
| UploadThing | File storage | 2 GB |
| Resend | Email | 3,000/month |

---

## 5. Dark Mode Implementation

Using `next-themes` — respects system preference, persists choice in localStorage.

```tsx
// app/layout.tsx
import { ThemeProvider } from "next-themes"

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

```tsx
// components/shared/ThemeToggle.tsx
"use client"
import { useTheme } from "next-themes"
import { Sun, Moon } from "lucide-react"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  return (
    <Button variant="ghost" size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
    </Button>
  )
}
```

**Tailwind v4 dark mode** — no `tailwind.config.js` needed. Use `@custom-variant dark (&:is(.dark *))` in globals.css (already in v0 globals.css). next-themes sets the `dark` class on `<html>` automatically.
shadcn/ui CSS variables automatically support dark mode — no extra setup needed.

---

## 6. Database Schema (Prisma)

Key improvements over original:
- `Category` model (admin-managed) replaces hardcoded strings
- Proper `passwordHash` — never store plain text
- Job status enum matches actual lifecycle
- Dual completion fields on Contract
- Admin flag on User

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ─── USERS ──────────────────────────────────────────────

model User {
  id           String    @id @default(cuid())
  email        String    @unique
  name         String
  passwordHash String    // bcryptjs — NEVER plain text
  role         Role      @default(FREELANCER)
  isAdmin      Boolean   @default(false)
  image        String?
  bio          String?
  location     String?   // country code e.g. "IN"
  hourlyRate   Decimal?  @db.Decimal(10, 2)
  isAvailable  Boolean   @default(true)
  // Freelancer-specific
  title        String?   // "Full Stack Developer"
  resumeUrl    String?
  portfolioUrl String?
  // Client-specific
  companyName        String?
  companyDescription String?
  // Stats (denormalized for performance)
  totalEarned Decimal @default(0) @db.Decimal(10, 2)
  totalSpent  Decimal @default(0) @db.Decimal(10, 2)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  skills              UserSkill[]
  postedJobs          Job[]          @relation("ClientJobs")
  proposals           Proposal[]
  clientContracts     Contract[]     @relation("ClientContracts")
  freelancerContracts Contract[]     @relation("FreelancerContracts")
  sentMessages        Message[]      @relation("SentMessages")
  conversations       Conversation[] @relation("Participants")
  workExperiences     WorkExperience[]
  educations          Education[]

  @@map("users")
}

model UserSkill {
  userId  String
  skillId String
  user    User  @relation(fields: [userId], references: [id], onDelete: Cascade)
  skill   Skill @relation(fields: [skillId], references: [id])

  @@id([userId, skillId])
  @@map("user_skills")
}

// ─── CATEGORIES (admin-managed) ─────────────────────────

model Category {
  id            String        @id @default(cuid())
  name          String        @unique
  subcategories Subcategory[]
  createdAt     DateTime      @default(now())

  @@map("categories")
}

model Subcategory {
  id         String   @id @default(cuid())
  name       String
  categoryId String
  category   Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  skills     Skill[]
  jobs       Job[]
  createdAt  DateTime @default(now())

  @@unique([name, categoryId])
  @@map("subcategories")
}

model Skill {
  id            String      @id @default(cuid())
  name          String      @unique
  subcategoryId String?
  subcategory   Subcategory? @relation(fields: [subcategoryId], references: [id])
  users         UserSkill[]
  jobs          JobSkill[]

  @@map("skills")
}

// ─── JOBS ────────────────────────────────────────────────

model Job {
  id              String          @id @default(cuid())
  title           String
  description     String          @db.Text
  budget          Decimal?        @db.Decimal(10, 2)
  budgetType      BudgetType      @default(FIXED)
  duration        String?         // "< 1 month", "1-3 months" etc.
  experienceLevel ExperienceLevel @default(INTERMEDIATE)
  status          JobStatus       @default(OPEN)
  clientId        String
  subcategoryId   String?

  client      User         @relation("ClientJobs", fields: [clientId], references: [id])
  subcategory Subcategory? @relation(fields: [subcategoryId], references: [id])
  skills      JobSkill[]
  proposals   Proposal[]
  contract    Contract?
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt

  @@map("jobs")
}

model JobSkill {
  jobId   String
  skillId String
  job     Job   @relation(fields: [jobId], references: [id], onDelete: Cascade)
  skill   Skill @relation(fields: [skillId], references: [id])

  @@id([jobId, skillId])
  @@map("job_skills")
}

// ─── PROPOSALS ───────────────────────────────────────────

model Proposal {
  id           String         @id @default(cuid())
  jobId        String
  freelancerId String
  coverLetter  String         @db.Text
  bidAmount    Decimal        @db.Decimal(10, 2)
  duration     String?
  status       ProposalStatus @default(PENDING)

  job        Job      @relation(fields: [jobId], references: [id])
  freelancer User     @relation(fields: [freelancerId], references: [id])
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  @@unique([jobId, freelancerId])  // one proposal per freelancer per job
  @@map("proposals")
}

// ─── CONTRACTS ───────────────────────────────────────────
// Dual completion: both parties must confirm before job is COMPLETED

model Contract {
  id           String         @id @default(cuid())
  jobId        String         @unique
  clientId     String
  freelancerId String
  agreedAmount Decimal        @db.Decimal(10, 2)
  status       ContractStatus @default(ACTIVE)

  // Dual completion tracking (the smart feature from the original)
  clientConfirmed     Boolean @default(false)
  freelancerConfirmed Boolean @default(false)

  startDate DateTime  @default(now())
  endDate   DateTime?
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt

  job        Job  @relation(fields: [jobId], references: [id])
  client     User @relation("ClientContracts",     fields: [clientId],     references: [id])
  freelancer User @relation("FreelancerContracts", fields: [freelancerId], references: [id])

  @@map("contracts")
}

// ─── MESSAGING ───────────────────────────────────────────

model Conversation {
  id           String    @id @default(cuid())
  participants User[]    @relation("Participants")
  messages     Message[]
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  @@map("conversations")
}

model Message {
  id             String       @id @default(cuid())
  conversationId String
  senderId       String
  content        String       @db.Text
  read           Boolean      @default(false)

  conversation Conversation @relation(fields: [conversationId], references: [id])
  sender       User         @relation("SentMessages", fields: [senderId], references: [id])
  createdAt    DateTime     @default(now())

  @@map("messages")
}

// ─── PROFILE SUPPLEMENTS ─────────────────────────────────

model WorkExperience {
  id          String    @id @default(cuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  title       String
  company     String
  description String?   @db.Text
  startDate   DateTime
  endDate     DateTime?
  current     Boolean   @default(false)
  createdAt   DateTime  @default(now())

  @@map("work_experiences")
}

model Education {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  school    String
  degree    String?
  field     String?
  startYear Int
  endYear   Int?
  createdAt DateTime @default(now())

  @@map("educations")
}

// ─── ENUMS ───────────────────────────────────────────────

enum Role {
  CLIENT
  FREELANCER
}

enum JobStatus {
  OPEN                           // just posted
  IN_PROGRESS                    // proposal accepted, work started
  PENDING_COMPLETION             // one party confirmed, waiting on the other
  COMPLETED                      // both parties confirmed
  CANCELLED
}

enum ProposalStatus {
  PENDING
  ACCEPTED
  REJECTED
  WITHDRAWN
  JOB_COMPLETED                  // final state after contract completes
}

enum ContractStatus {
  ACTIVE
  PENDING_COMPLETION             // one confirmed, waiting
  COMPLETED
  DISPUTED
  CANCELLED
}

enum BudgetType {
  FIXED
  HOURLY
}

enum ExperienceLevel {
  ENTRY
  INTERMEDIATE
  EXPERT
}
```

---

## 7. Auth Flow (Custom JWT)

The original stored passwords as plain text — this is a critical security fix.

```
REGISTER (3-step, preserved from original):
  Step 1: User picks role (CLIENT / FREELANCER)
  Step 2: Enter email → OTP sent via Resend → enter 6-digit code to verify
  Step 3: Fill profile form (name, password, country, role-specific fields)
           → bcryptjs.hash(password, 12)
           → prisma.user.create(...)
           → sign JWT { userId, email, role, isAdmin }
           → set httpOnly cookie: token=<jwt>; HttpOnly; Secure; SameSite=Lax; Max-Age=604800
           → redirect to /dashboard

LOGIN:
  POST /api/auth/login
    → bcryptjs.compare(plaintext, hash)
    → sign JWT → set cookie
    → Zustand useAuthStore.setUser(displayUser)

LOGOUT:
  POST /api/auth/logout
    → clear cookie
    → useAuthStore.clearUser()
    → redirect /login
```

**Security notes:**
- JWT in `httpOnly` cookie — JS cannot read it (XSS protection)
- `bcryptjs` cost factor 12 — ~300ms hash time (brute-force resistant)
- `SameSite=Lax` cookie — CSRF protection
- Admin routes check `user.isAdmin === true` in middleware

---

## 8. Dual Job Completion Flow

This is the most interesting feature from the original — preserve it.

```
Contract created (on proposal accept)
  → job.status = IN_PROGRESS
  → contract.status = ACTIVE
  → contract.clientConfirmed = false
  → contract.freelancerConfirmed = false

Freelancer clicks "I've completed the work":
  → contract.freelancerConfirmed = true
  → job.status = PENDING_COMPLETION
  → email sent to client: "Freelancer marked work as done"

Client clicks "I confirm completion":
  → contract.clientConfirmed = true
  → contract.status = COMPLETED
  → job.status = COMPLETED
  → proposal.status = JOB_COMPLETED
  → user.totalEarned += agreedAmount (freelancer)
  → user.totalSpent += agreedAmount (client)
  → email to both: "Contract completed — [details]"

If client disputes: contract.status = DISPUTED (handle manually)
```

---

## 9. Responsive Layout

| Breakpoint | Sidebar behavior | Layout |
|---|---|---|
| < 768px (mobile) | Hidden, hamburger → Sheet drawer | Single column |
| 768–1023px (tablet) | Icon-only collapsed | Side-by-side where needed |
| 1024px+ (desktop) | Full sidebar with labels | Multi-column |

---

## 10. Environment Variables

```bash
# .env.local
DATABASE_URL="postgresql://..."
JWT_SECRET="32-char-minimum-random-string"
UPLOADTHING_SECRET="sk_live_..."
UPLOADTHING_APP_ID="..."
RESEND_API_KEY="re_..."
NEXT_PUBLIC_APP_URL="http://localhost:3000"
ADMIN_EMAIL="admin@yourdomain.com"   # seeded admin account
```

---

## 11. What's Not in v1

- Stripe / payments (old project had a fake payment gateway — replace with real Stripe in v2)
- Real-time chat (polling at 5s in v1)
- Reviews & ratings
- Push notifications
