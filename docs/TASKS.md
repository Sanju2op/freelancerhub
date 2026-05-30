# TASKS.md
> Phased build plan — work top to bottom, don't skip phases.
> The v0 design zip gives you a head start: ~40% of the UI already exists.
> Status: [ ] Todo  [x] Done  [~] In Progress  [!] Blocked
>
> IMPORTANT: Two types of tasks below:
>  🟢 COPY  — take file from v0 zip, move to correct path, wire up real data
>  🔨 BUILD — write from scratch following DESIGN.md patterns

---

## PHASE 0 — Project Scaffold
*~1 day. Everything else depends on this.*

- [ ] **P0-1** Init Next.js app
  ```bash
  npx create-next-app@latest . \
    --typescript --tailwind --eslint --app \
    --import-alias="@/*" --no-src-dir
  ```
  When prompted: pick Tailwind v4 (not v3).

- [ ] **P0-2** Install all packages
  ```bash
  # Core UI (most already in v0 package.json)
  npm install react-hook-form @hookform/resolvers zod
  npm install zustand @tanstack/react-query @tanstack/react-query-devtools
  npm install nuqs sonner date-fns
  npm install next-themes lucide-react
  npm install tw-animate-css
  npm install @t3-oss/env-nextjs
  npm install recharts          # admin charts — already in v0 package.json
  npm install input-otp         # OTP boxes for email verify — already in v0 package.json

  # Auth
  npm install jose bcryptjs
  npm install -D @types/bcryptjs

  # DB
  npm install prisma @prisma/client
  npx prisma init

  # File uploads + email
  npm install uploadthing @uploadthing/react
  npm install resend

  # Dev tooling
  npm install -D prettier eslint-config-prettier
  ```

  Exact versions from v0 package.json (pin these to avoid surprises):
  ```json
  "next": "16.2.6",
  "react": "^19",
  "tailwindcss": "^4.2.0",
  "@tailwindcss/postcss": "^4.2.0",
  "tw-animate-css": "1.3.3",
  "lucide-react": "^0.564.0",
  "next-themes": "^0.4.6",
  "sonner": "^1.7.1",
  "recharts": "2.15.0",
  "date-fns": "4.1.0",
  "input-otp": "1.4.2",
  "react-hook-form": "^7.54.1",
  "zod": "^3.24.1",
  "@tanstack/react-query": "^5.0.0",
  "zustand": "^5.0.0",
  "nuqs": "^2.0.0",
  "jose": "^5.0.0",
  "bcryptjs": "^2.4.3"
  ```

- [ ] **P0-3** 🟢 COPY globals.css from v0 zip
  ```
  v0: app/globals.css  →  your: app/globals.css
  ```
  Then apply the 3 fixes from DESIGN.md Section 9:
  - Fix dark mode primary color (keeps green, not white)
  - Add dark mode shadow variable overrides
  - Confirm `@import 'tw-animate-css'` is present

- [ ] **P0-4** 🟢 COPY all shadcn/ui components from v0 zip
  ```
  v0: components/ui/*  →  your: components/ui/*
  ```
  Everything is already installed in the v0 zip. Don't re-run `npx shadcn@latest add`
  for components that already exist — you'll get version conflicts with Tailwind v4.

- [ ] **P0-5** 🔨 Setup Neon PostgreSQL
  - Create project at neon.tech (free)
  - Create `dev` branch for local, `main` branch for production
  - Copy dev connection string to `.env.local`
  - Paste full schema from ARCHITECTURE.md into `prisma/schema.prisma`
  - `npx prisma migrate dev --name init`
  - `npx prisma generate`

- [ ] **P0-6** 🔨 Create `env.ts` at root (type-safe env)
  ```ts
  import { createEnv } from "@t3-oss/env-nextjs"
  import { z } from "zod"
  export const env = createEnv({
    server: {
      DATABASE_URL: z.string().url(),
      JWT_SECRET: z.string().min(32),
      RESEND_API_KEY: z.string(),
      UPLOADTHING_SECRET: z.string(),
      UPLOADTHING_APP_ID: z.string(),
      ADMIN_EMAIL: z.string().email(),
    },
    client: { NEXT_PUBLIC_APP_URL: z.string().url() },
    runtimeEnv: { /* map each */ }
  })
  ```

- [ ] **P0-7** 🔨 Create `lib/db.ts` — Prisma singleton
  ```ts
  import { PrismaClient } from "@prisma/client"
  const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }
  export const db = globalForPrisma.prisma ?? new PrismaClient()
  if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db
  ```

- [ ] **P0-8** 🔨 Create `lib/auth/` — JWT utilities
  - `jwt.ts` — `signToken(payload)`, `verifyToken(token)` using `jose`
  - `password.ts` — `hashPassword(plain)`, `comparePassword(plain, hash)` using `bcryptjs`
  - `session.ts` — `getSession()` reads httpOnly cookie and returns `JWTPayload | null`

- [ ] **P0-9** 🔨 Create `lib/constants/countries.ts`
  Full country list as `as const` array. `getCountryName(code)` helper.
  This replaces the 5x copy-paste from the original project.

- [ ] **P0-10** 🔨 Create `lib/utils.ts`
  ```ts
  // cn() comes from shadcn — already in v0 lib/utils.ts, copy it
  export { cn } from "@/lib/utils"  // or just reuse v0's lib/utils.ts directly
  export function formatCurrency(amount: number): string { ... }
  export function timeAgo(date: Date | string): string { ... }
  export function formatDate(date: Date | string): string { ... }
  ```
  🟢 COPY `lib/utils.ts` from v0 and extend with the above helpers.

- [ ] **P0-11** 🔨 Setup Zustand stores (`store/` directory)
  - `useAuthStore.ts` — user display object, setUser, clearUser, persist middleware
  - `useUIStore.ts` — sidebarOpen, toggleSidebar
  - `useMessageStore.ts` — unreadCount

- [ ] **P0-11b** 🔨 Create `components/providers/QueryProvider.tsx`
  Required by root layout. Must be a Client Component since TanStack Query uses React context.
  ```tsx
  "use client"
  import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
  import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
  import { useState } from "react"

  export default function QueryProvider({ children }: { children: React.ReactNode }) {
    const [queryClient] = useState(() => new QueryClient({
      defaultOptions: { queries: { staleTime: 60 * 1000 } }
    }))
    return (
      <QueryClientProvider client={queryClient}>
        {children}
        <ReactQueryDevtools initialIsOpen={false} />
      </QueryClientProvider>
    )
  }
  ```

- [ ] **P0-12** 🔨 Setup root layout with providers
  ```tsx
  // app/layout.tsx — replace v0 version with this
  import { ThemeProvider } from "next-themes"
  import { Toaster } from "sonner"
  import { Inter } from "next/font/google"
  import QueryProvider from "@/components/providers/QueryProvider"
  import "./globals.css"

  const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

  export default function RootLayout({ children }) {
    return (
      <html lang="en" suppressHydrationWarning>  {/* suppressHydrationWarning is required for next-themes */}
        <body className={`${inter.variable} font-sans antialiased`}>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <QueryProvider>
              {children}
              <Toaster richColors position="top-right" />
            </QueryProvider>
          </ThemeProvider>
        </body>
      </html>
    )
  }
  ```

- [ ] **P0-13** 🔨 Setup UploadThing
  - Create account at uploadthing.com → get keys
  - `app/api/uploadthing/route.ts` — file router (profileImage: image 4MB, resume: PDF 8MB)
  - `lib/uploadthing.ts` — typed client

- [ ] **P0-14** 🔨 Setup Resend + email templates
  - `lib/email.ts` — `sendVerificationEmail()`, `sendProposalAcceptedEmail()`,
    `sendProposalRejectedEmail()`, `sendContractCreatedEmail()`, `sendCompletionEmail()`

- [ ] **P0-15** 🔨 Create `.env.example` + configure `.gitignore`
  - `.env.example` with all keys, empty values — commit this
  - Verify `.env.local` is in `.gitignore` — never commit it

- [ ] **P0-16** 🔨 Prisma seed file
  ```ts
  // prisma/seed.ts
  // Seed: default categories (Web Dev, Mobile Dev, Design, Writing, Marketing)
  // Each with subcategories and skills
  // Seed one admin user
  ```
  ```bash
  npx prisma db seed
  ```

---

## PHASE 1 — Auth Layout & Pages

- [ ] **P1-1** 🔨 Auth group layout (`app/(auth)/layout.tsx`)
  - Centered full-screen, no sidebar/navbar
  - ThemeToggle in top-right corner (outside card)
  - Check for existing session → redirect to `/dashboard` if found

- [ ] **P1-2** 🟢 Login page — COPY from v0, then wire up
  ```
  v0: app/login/page.tsx  →  app/(auth)/login/page.tsx
  ```
  Wire up:
  - Wrap form in `react-hook-form` + Zod (`loginSchema` in `lib/validations/auth.ts`)
  - `loginAction` in `lib/actions/auth.actions.ts`
  - On success: set JWT cookie, `useAuthStore.setUser()`, redirect `/dashboard`
  - On fail: `toast.error("Invalid email or password")`

- [ ] **P1-3** 🟢🔨 Register page — COPY + split into 3 steps
  ```
  v0: app/register/page.tsx  →  app/(auth)/register/page.tsx
  ```
  v0 has steps 1+3 on one page. Split into:

  **Step 1** (from v0): Role toggle pill already exists.
  Enhance to also show two large card options (Briefcase / Code icons):
  ```tsx
  // components/auth/RoleSelect.tsx
  // Two large selectable cards — CLIENT or FREELANCER
  // Green border + bg-primary/5 when selected
  ```

  **Step 2**: Email verify — new, no v0 baseline
  ```tsx
  // components/auth/EmailVerifyForm.tsx
  // Input email → POST /api/auth/send-verification → Resend sends 6-digit code
  // 6 OTP boxes using input-otp (already in package.json)
  // Resend code link (60s cooldown)
  ```

  **Step 3** (from v0): Profile form already exists.
  Add role-aware fields — CLIENT gets company name/desc, FREELANCER gets title/skills/bio.

- [ ] **P1-4** 🔨 Forgot password flow
  - Enter email → `sendPasswordResetEmail()` → link with signed JWT token
  - Reset page: new password form → `resetPasswordAction`

- [ ] **P1-5** 🔨 API routes
  ```
  app/api/auth/register/route.ts
  app/api/auth/login/route.ts
  app/api/auth/logout/route.ts
  app/api/auth/send-verification/route.ts
  ```

- [ ] **P1-6** 🔨 Middleware (`middleware.ts` at root)
  ```ts
  // Protect (main)/* and (admin)/* routes
  // Verify JWT from httpOnly cookie
  // Redirect /login if invalid/missing
  // Admin routes: check isAdmin in JWT payload
  export const config = {
    matcher: ["/(main)/:path*", "/(admin)/:path*"]
  }
  ```

- [ ] **P1-7** 🔨 Logout action
  `logoutAction` → clear cookie → `useAuthStore.clearUser()` → redirect `/login`

---

## PHASE 2 — App Shell & Dark Mode

- [ ] **P2-1** 🔨 `components/shared/ThemeToggle.tsx`
  ```tsx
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
        <span className="sr-only">Toggle theme</span>
      </Button>
    )
  }
  ```

- [ ] **P2-2** 🟢 Navbar — COPY from v0, then extend
  ```
  v0: components/dashboard/top-navbar.tsx  →  components/layout/Navbar.tsx
  ```
  Add:
  - `ThemeToggle` between notifications bell and user avatar
  - Mobile hamburger button that opens `MobileSidebar`
  - Read user name/initials from `useAuthStore` (not hardcoded)

- [ ] **P2-3** 🟢 Sidebar — COPY from v0, then extend
  ```
  v0: components/dashboard/sidebar.tsx  →  components/layout/Sidebar.tsx
  ```
  Already has role-aware nav items from props. Wire up:
  - Get role from `useAuthStore().user?.role` instead of props
  - Add `Freelancers` nav item for both roles
  - ThemeToggle in sidebar footer (alternative to navbar placement)

- [ ] **P2-4** 🔨 Mobile sidebar (`components/layout/MobileSidebar.tsx`)
  - shadcn `Sheet` component (already in `components/ui/sheet.tsx`)
  - Same nav items as desktop sidebar
  - Auto-closes on link click

- [ ] **P2-5** 🔨 Main layout (`app/(main)/layout.tsx`)
  ```tsx
  export default function MainLayout({ children }) {
    return (
      <div className="min-h-screen bg-background">
        <Sidebar />             {/* fixed left, hidden on mobile */}
        <MobileSidebar />       {/* Sheet trigger only */}
        <div className="md:pl-60 flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>
    )
  }
  ```

- [ ] **P2-6** 🟢🔨 Dashboard pages — COPY from v0, wire real data
  ```
  v0: app/dashboard/client/page.tsx    →  app/(main)/dashboard/page.tsx (role-switch)
  v0: app/dashboard/freelancer/page.tsx  (same file, conditional render by role)
  ```
  Wire up: replace all mock data with real Prisma queries (Server Component).

  🟢 COPY these supporting components:
  ```
  v0: components/dashboard/stats-card.tsx        →  components/dashboard/StatCard.tsx
  v0: components/dashboard/client-job-card.tsx   →  components/jobs/ClientJobCard.tsx
  v0: components/dashboard/proposal-table.tsx    →  components/proposals/ProposalTable.tsx
  v0: components/dashboard/received-proposals-table.tsx → components/proposals/ReceivedProposalsTable.tsx
  ```

  **Dark mode fix needed in EVERY status badge** (in copied files):
  ```tsx
  // v0 has hardcoded light-mode-only badge classes:
  // ❌ "bg-yellow-100 text-yellow-700"

  // ✅ Replace with dark-aware variants:
  const statusConfig = {
    pending:     "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
    accepted:    "bg-green-100  text-green-700  dark:bg-green-900/30  dark:text-green-400",
    rejected:    "bg-red-100    text-red-700    dark:bg-red-900/30    dark:text-red-400",
    shortlisted: "bg-blue-100   text-blue-700   dark:bg-blue-900/30   dark:text-blue-400",
    open:        "bg-green-100  text-green-700  dark:bg-green-900/30  dark:text-green-400",
    "in-progress":"bg-blue-100  text-blue-700   dark:bg-blue-900/30   dark:text-blue-400",
    closed:      "bg-gray-100   text-gray-600   dark:bg-gray-800      dark:text-gray-400",
  }
  ```
  This fix applies to: `ClientJobCard`, `ReceivedProposalsTable`, `ProposalTable`,
  and every new status badge component you build.

---

## PHASE 3 — Categories (Admin-seeded dependency)

- [ ] **P3-1** 🔨 Prisma seed file — default category tree
  ```
  Web Development → (Frontend Dev, Backend Dev, Full Stack Dev)
    Frontend Dev → [React, Vue.js, Angular, TypeScript, HTML/CSS]
    Backend Dev  → [Node.js, Python, PHP, Java, PostgreSQL]
  Mobile Development → (iOS, Android, Cross-platform)
  Design & Creative → (UI/UX Design, Graphic Design, Logo Design)
  Writing & Translation → (Content Writing, Copywriting, SEO Writing)
  Digital Marketing → (SEO, Social Media, PPC Advertising)
  Data & Analytics → (Data Analysis, Machine Learning, Business Intelligence)
  ```

- [ ] **P3-2** 🔨 Admin category page (covered in Phase 10)
  Seed is enough to unblock job posting.

---

## PHASE 4 — Jobs

- [ ] **P4-1** 🟢 Browse Jobs — COPY from v0, wire real data + add nuqs
  ```
  v0: app/browse-jobs/page.tsx             →  app/(main)/jobs/page.tsx (FREELANCER view)
  v0: components/browse/browse-job-card.tsx →  components/jobs/BrowseJobCard.tsx
  v0: components/browse/job-filter-sidebar.tsx → components/jobs/JobFilters.tsx
  ```
  Changes:
  - Filter state: replace `useState` with `nuqs` `useQueryState` (URL-synced, bookmarkable)
  - Add Category + Subcategory cascading selects to filter sidebar
  - Wire real DB query: `db.job.findMany({ where: { status: "OPEN", ...filters } })`
  - Add pagination (cursor-based)

- [ ] **P4-2** 🔨 My Jobs — CLIENT view (`app/(main)/jobs/page.tsx` role branch)
  - List client's own jobs with status filter tabs (Open / In Progress / Completed)
  - `ClientJobCard` already copied in P2-6
  - Edit + Delete with `ConfirmDialog` (not window.confirm)

- [ ] **P4-3** 🟢 Job Detail — COPY from v0, wire real data
  ```
  v0: app/jobs/[id]/page.tsx              →  app/(main)/jobs/[id]/page.tsx
  v0: components/jobs/job-detail-sidebar.tsx → components/jobs/JobDetailSidebar.tsx
  v0: components/jobs/proposal-form.tsx    →  components/proposals/ProposalForm.tsx
  ```
  Changes:
  - Convert from `"use client"` to Server Component (fetch job from DB)
  - CLIENT view: show `ReceivedProposalsTable` below description instead of proposal form
  - Fetch real `hasSubmitted` from DB
  - Add `notFound()` if job ID doesn't exist
  - Add `generateMetadata` for SEO

- [ ] **P4-4** 🔨 Job Post form (`app/(main)/jobs/post/page.tsx`)
  Multi-step with progress indicator:
  - Step 1: Category → Subcategory (cascading selects from DB)
  - Step 2: Skills (TagInput combobox), Title, Description
  - Step 3: Budget (toggle Fixed/Hourly), Duration, Experience Level
  - Step 4: Review & Post
  - `createJobAction`

- [ ] **P4-5** 🔨 Job Edit (`app/(main)/jobs/[id]/edit/page.tsx`)
  - Pre-filled form — CLIENT only
  - Warn if proposals exist (ConfirmDialog)
  - `updateJobAction`

- [ ] **P4-6** 🔨 Shared components needed
  ```
  components/shared/ConfirmDialog.tsx   → shadcn AlertDialog wrapper
  components/shared/EmptyState.tsx      → illustration + message + CTA
  components/shared/TagInput.tsx        → combobox with skill autocomplete + add new
  components/shared/StatusBadge.tsx     → uses statusConfig with dark: variants
  ```

---

## PHASE 5 — Proposals

- [ ] **P5-1** 🟢 ProposalForm — COPY from v0, wire up
  ```
  v0: components/jobs/proposal-form.tsx  →  components/proposals/ProposalForm.tsx
  ```
  Add:
  - `react-hook-form` + Zod (replace raw `useState` form)
  - Duration select field (v0 only has bid + cover letter)
  - `submitProposalAction`
  - Min 100 char validation on cover letter

- [ ] **P5-2** 🔨 My Proposals — FREELANCER (`app/(main)/proposals/page.tsx`)
  - Filter tabs: All / Pending / Accepted / Rejected / Withdrawn / Completed
  - `ProposalCard` per proposal (reuse `ProposalTable` pattern from v0)
  - Withdraw button (Pending only) → `ConfirmDialog` → `withdrawProposalAction`
  - Empty state per filter

- [ ] **P5-3** 🔨 Proposal detail (`app/(main)/proposals/[id]/page.tsx`)
  - Full cover letter, freelancer profile summary, bid, dates
  - CLIENT: Accept / Reject buttons → triggers emails

- [ ] **P5-4** 🔨 Accept/Reject actions + emails
  - `acceptProposalAction` → creates Contract → sends email to both via Resend
  - `rejectProposalAction` → sends rejection email to freelancer

---

## PHASE 6 — Contracts + Dual Completion

- [ ] **P6-1** 🔨 Contract auto-creation on proposal accept
  In `acceptProposalAction`:
  ```ts
  // 1. Reject all other proposals for this job
  // 2. Create contract record
  // 3. Set job.status = IN_PROGRESS
  // 4. Send contract email to both parties
  ```

- [ ] **P6-2** 🔨 Contracts list (`app/(main)/contracts/page.tsx`)
  - Tabs: Active / Pending Completion / Completed / Cancelled
  - `ContractCard` — job title, other party avatar+name, agreed amount, dates, status badge
  - Dark: variant status badges (same fix as Phase 2)

- [ ] **P6-3** 🔨 Contract detail + dual completion (`app/(main)/contracts/[id]/page.tsx`)
  Build `components/contracts/CompletionConfirm.tsx`:
  ```
  Two circle indicators — Client + Freelancer
  Green filled checkmark = confirmed, gray empty = waiting

  FREELANCER: shows "Mark Work as Complete" button
  After click → freelancerConfirmed=true, job.status=PENDING_COMPLETION
  Button changes to "✓ You've marked this complete — waiting for client"

  CLIENT: "Confirm Completion" appears only after freelancer confirms
  After click → clientConfirmed=true, status=COMPLETED, emails sent
  Green success banner: "🎉 Contract Completed — ₹XX,XXX earned/paid"
  ```

---

## PHASE 7 — Freelancers / Talent Marketplace

- [ ] **P7-1** 🔨 Freelancers browse page (`app/(main)/freelancers/page.tsx`)
  - Server Component — list freelancers
  - Search by name, skills, bio (Postgres full-text: `to_tsvector` + `to_tsquery`)
  - Filter by skills, availability toggle
  - `FreelancerCard` — avatar, name, title, skills, jobs completed, available badge

- [ ] **P7-2** 🔨 `components/freelancers/FreelancerCard.tsx`
  Follow BrowseJobCard pattern: `shadow-card hover:shadow-card-hover hover:-translate-y-0.5`

- [ ] **P7-3** 🔨 `components/freelancers/ContactDialog.tsx`
  Replaces `window.prompt()` from original:
  - shadcn Dialog with textarea
  - CLIENT only — disabled for freelancers
  - `contactFreelancerAction` → Resend email to freelancer

- [ ] **P7-4** 🔨 Public profile (`app/(main)/profile/[userId]/page.tsx`)
  - Avatar, name, title, location, rate, availability badge
  - Bio, skills, experience, education
  - Contact button → ContactDialog
  - `generateMetadata` for SEO

---

## PHASE 8 — Settings / Profile Edit

- [ ] **P8-1** 🔨 Settings page (`app/(main)/settings/page.tsx`)
  Sections with save-per-section:
  1. Profile photo (UploadThing image)
  2. Basic info (name, location, bio)
  3. Professional info — FREELANCER: title, rate, availability, portfolio URL
  4. Company info — CLIENT: company name, description
  5. Skills — FREELANCER: TagInput combobox
  6. Resume — FREELANCER: UploadThing PDF
  7. Work Experience — list + Add/Edit/Delete via Dialog
  8. Education — list + Add/Edit/Delete via Dialog
  9. Password change form (separate section)

---

## PHASE 9 — Messaging

- [ ] **P9-1** 🔨 Conversations list (`app/(main)/messages/page.tsx`)
  - Sorted by latest message, unread count badge
  - `ConversationList` component

- [ ] **P9-2** 🔨 Thread page (`app/(main)/messages/[conversationId]/page.tsx`)
  - Chat bubbles: sent right (bg-primary text-primary-foreground), received left (bg-muted)
  - `MessageInput` — textarea + send button
  - `sendMessageAction`
  - Poll for new messages every 5s (`useEffect` + `refetch`)
  - Mark as read on view

- [ ] **P9-3** 🔨 Start conversation helper
  `getOrCreateConversationAction` — used from: ContactDialog, proposal accept, job detail

---

## PHASE 10 — Admin Panel

- [ ] **P10-1** 🔨 Admin layout (`app/(admin)/layout.tsx`)
  Separate from main — admin nav only (no user sidebar)

- [ ] **P10-2** 🔨 Admin login (`app/(admin)/login/page.tsx`)
  Reuse login card pattern from v0 — check `isAdmin === true` in JWT

- [ ] **P10-3** 🔨 Admin overview (`app/(admin)/dashboard/page.tsx`)
  - Metrics: total users, jobs, proposals, contracts
  - Charts using `recharts` (already in package.json): users over time, jobs by status
  - `StatsCard` components (copy from v0)

- [ ] **P10-4** 🔨 Manage users (`app/(admin)/dashboard/users/page.tsx`)
  - Table: avatar, name, email, role badge, joined date
  - Edit role, toggle admin
  - Delete (ConfirmDialog)
  - Search

- [ ] **P10-5** 🔨 Manage jobs + proposals (similar table pattern)

- [ ] **P10-6** 🔨 Manage categories (`app/(admin)/dashboard/categories/page.tsx`)
  Full CRUD on Category → Subcategory → Skill tree

---

## PHASE 11 — Polish & Ship

- [ ] **P11-1** Loading states
  - `loading.tsx` for every route group level
  - Skeleton for every card (JobCard, FreelancerCard, ContractCard)
  - Tailwind `animate-pulse` on skeleton rects

- [ ] **P11-2** Empty states
  `EmptyState` built in P4-6. Wire to every list page.

- [ ] **P11-3** Error boundaries
  - `error.tsx` at `(main)` and `(admin)` level
  - Friendly card with retry button + "Back to dashboard" link

- [ ] **P11-4** `not-found.tsx` pages
  - Job not found, user not found, contract not found

- [ ] **P11-5** Full mobile pass (test at 375px)
  - Every page at 375px width
  - Fix any overflows: `overflow-x-hidden` on tables → horizontal scroll `overflow-x-auto`
  - Proposal form: full-width buttons
  - Dashboard stats: 2×2 grid on mobile

- [ ] **P11-6** Dark mode pass (test every screen)
  - Status badges: all have dark: variants
  - No hardcoded color classes anywhere
  - Inset shadows visible in dark (add `dark:border dark:border-border/60` where needed)

- [ ] **P11-7** SEO
  - `generateMetadata` for job detail, profile, freelancer pages
  - `sitemap.ts` for public pages
  - `robots.ts`

- [ ] **P11-8** Deployment
  See DEPLOYMENT.md. Build command: `prisma generate && prisma migrate deploy && next build`
  Test locally first: `npm run build && npm start`

---

## File Migration Summary (v0 → Your Project)

| v0 Path | Your Path | Action |
|---|---|---|
| `app/globals.css` | `app/globals.css` | 🟢 Copy + 3 fixes |
| `app/layout.tsx` | `app/layout.tsx` | 🟢 Copy + add ThemeProvider/Sonner |
| `app/login/page.tsx` | `app/(auth)/login/page.tsx` | 🟢 Copy + wire hook-form |
| `app/register/page.tsx` | `app/(auth)/register/page.tsx` | 🟢 Copy + split 3 steps |
| `app/browse-jobs/page.tsx` | `app/(main)/jobs/page.tsx` | 🟢 Copy + nuqs + real data |
| `app/jobs/[id]/page.tsx` | `app/(main)/jobs/[id]/page.tsx` | 🟢 Copy + Server Component |
| `app/dashboard/client/page.tsx` | `app/(main)/dashboard/page.tsx` | 🟢 Copy + merge + real data |
| `app/dashboard/freelancer/page.tsx` | (merge into dashboard/page.tsx) | 🟢 Copy + merge |
| `components/ui/*` | `components/ui/*` | 🟢 Copy all |
| `components/landing/*` | `components/landing/*` | 🟢 Copy all + add ThemeToggle to Navbar |
| `components/dashboard/sidebar.tsx` | `components/layout/Sidebar.tsx` | 🟢 Copy + role from store |
| `components/dashboard/top-navbar.tsx` | `components/layout/Navbar.tsx` | 🟢 Copy + ThemeToggle |
| `components/dashboard/stats-card.tsx` | `components/dashboard/StatCard.tsx` | 🟢 Copy |
| `components/dashboard/job-card.tsx` | `components/jobs/JobCard.tsx` | 🟢 Copy |
| `components/dashboard/client-job-card.tsx` | `components/jobs/ClientJobCard.tsx` | 🟢 Copy + dark badges |
| `components/dashboard/proposal-table.tsx` | `components/proposals/ProposalTable.tsx` | 🟢 Copy + dark badges |
| `components/dashboard/received-proposals-table.tsx` | `components/proposals/ReceivedProposalsTable.tsx` | 🟢 Copy + dark badges |
| `components/browse/browse-job-card.tsx` | `components/jobs/BrowseJobCard.tsx` | 🟢 Copy |
| `components/browse/job-filter-sidebar.tsx` | `components/jobs/JobFilters.tsx` | 🟢 Copy + nuqs |
| `components/jobs/job-detail-sidebar.tsx` | `components/jobs/JobDetailSidebar.tsx` | 🟢 Copy |
| `components/jobs/proposal-form.tsx` | `components/proposals/ProposalForm.tsx` | 🟢 Copy + hook-form |
| `lib/utils.ts` | `lib/utils.ts` | 🟢 Copy + extend |
| `public/*` | `public/*` | 🟢 Copy all |
| — | `components/providers/QueryProvider.tsx` | 🔨 Build (P0-11b) |
| — | `components/shared/ThemeToggle.tsx` | 🔨 Build |
| — | `components/shared/StatusBadge.tsx` | 🔨 Build |
| — | `components/shared/ConfirmDialog.tsx` | 🔨 Build |
| — | `components/shared/EmptyState.tsx` | 🔨 Build |
| — | `components/shared/TagInput.tsx` | 🔨 Build |
| — | `components/auth/*` | 🔨 Build |
| — | `components/contracts/*` | 🔨 Build |
| — | `components/freelancers/*` | 🔨 Build |
| — | `components/messages/*` | 🔨 Build |
| — | `store/*` | 🔨 Build |
| — | `lib/auth/*` | 🔨 Build |
| — | `lib/actions/*` | 🔨 Build |
| — | `lib/validations/*` | 🔨 Build |
| — | `app/(admin)/*` | 🔨 Build |
| — | `app/(main)/contracts/*` | 🔨 Build |
| — | `app/(main)/freelancers/*` | 🔨 Build |
| — | `app/(main)/messages/*` | 🔨 Build |
| — | `app/(main)/settings/*` | 🔨 Build |
| — | `prisma/schema.prisma` | 🔨 Build |

---

## Backlog (v2 — After Launch)
- [ ] Stripe payments
- [ ] Real-time chat (Pusher/Ably)
- [ ] Reviews & ratings post-contract
- [ ] Job bookmarks
- [ ] Notification bell (real push)
- [ ] Advanced admin charts
