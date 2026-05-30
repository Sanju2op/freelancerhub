# CONVENTIONS.md
> Code standards for the Freelance Marketplace rebuild.
> Read before writing any code. Paste the AI prompt template (Section 10)
> at the start of every Cursor/Copilot/Claude session.

---

## 1. Component Placement — The Most Important Rule

```
components/
├── ui/          → shadcn/ui auto-generated. NEVER edit these manually.
├── providers/   → React context wrappers (QueryProvider, etc.) — Client Components only.
├── shared/      → Used in 2+ different feature areas. ALWAYS goes here.
├── layout/      → Navbar, Sidebar, Footer — app shell only.
├── auth/        → Only used in (auth) pages.
├── dashboard/   → Only used in dashboard page.
├── jobs/        → Only used in jobs pages.
├── proposals/   → Only used in proposals pages.
├── contracts/   → Only used in contracts pages.
├── freelancers/ → Only used in freelancers/talent page.
├── messages/    → Only used in messages pages.
└── profile/     → Only used in profile/settings pages.
```

**The decision rule:**
- Used in 1 feature? → Feature folder.
- Used in 2+ features? → `components/shared/`. No exceptions.
- Never duplicate a component across folders. Import from where it lives.

```
✅ StatusBadge used in jobs, proposals, contracts → components/shared/StatusBadge.tsx
✅ JobCard used only in jobs pages               → components/jobs/JobCard.tsx
❌ JobCard also created in dashboard/            → WRONG. Import from components/jobs/
✅ SkillBadge used in profile + freelancers page → components/shared/SkillBadge.tsx
```

---

## 2. Server vs Client Components

**Always Server Component by default.** Only `"use client"` when the component needs:
- `useState`, `useEffect`, `useRef`, or any hook
- Browser event handlers (`onClick`, `onChange`)
- Browser APIs (`window`, `document`, `localStorage`)
- Zustand store access

```tsx
// ✅ Server Component — fetches directly from DB, zero client JS
// app/(main)/jobs/page.tsx
export default async function JobsPage() {
  const jobs = await db.job.findMany({ where: { status: "OPEN" }, ... })
  return <JobList jobs={jobs} />
}

// ✅ Client Component — only because it needs interaction
// components/jobs/JobFilters.tsx
"use client"
export function JobFilters() {
  const [category, setCategory] = useQueryState("category")  // nuqs
  ...
}
```

**Never fetch inside a Client Component with useEffect.** Fetch in Server Components, pass as props. If you need reactive server data in a Client Component, use TanStack Query.

---

## 3. TypeScript — Anti-Patterns to Refuse

### ❌ Never use `any`
```ts
// ❌ Kills type safety for the entire call chain
function processJob(data: any) { ... }

// ✅ Use unknown + narrow, or the real type
function processJob(data: unknown) {
  const job = jobSchema.parse(data)  // Zod narrows it
}
// or
function processJob(data: JobPostInput) { ... }
```

### ❌ Never use non-null assertions (`!`) without a comment
```ts
// ❌
const user = getSession()!

// ✅ Guard it
const user = await getSession()
if (!user) redirect("/login")

// ✅ Or explain why it's safe
const form = document.getElementById("root")! // always exists — rendered by layout
```

### ❌ Never use `as` to cast away errors
```ts
// ❌ You're lying to the compiler
const job = response as Job

// ✅ Parse and let inference work
const job = jobSchema.parse(response)
```

### ❌ Never use `@ts-ignore` or `@ts-nocheck`
Fix the type. Do not silence it.

### ✅ Use Prisma-generated payload types
```ts
// types/index.ts
import type { Prisma } from "@prisma/client"

export type JobWithDetails = Prisma.JobGetPayload<{
  include: {
    client: { select: { id: true; name: true; image: true; location: true } }
    skills: { include: { skill: true } }
    subcategory: { include: { category: true } }
    _count: { select: { proposals: true } }
  }
}>

export type ProposalWithJob = Prisma.ProposalGetPayload<{
  include: {
    job: { include: { client: true } }
    freelancer: { select: { id: true; name: true; image: true; title: true } }
  }
}>
```

---

## 4. AI Agent Traps — Watch for These Specifically

These are patterns the original project had AND patterns AI agents commonly generate. Reject them all.

### Trap 1: Duplicating shared components in feature folders
```
❌ AI creates: components/dashboard/SkillBadge.tsx
   while components/shared/SkillBadge.tsx already exists

✅ Always check components/shared/ before creating anything new.
   If it exists, import it. If it's similar, generalize and put it in shared/.
```

### Trap 2: `any` types (extremely common)
```ts
❌ const handleSubmit = (data: any) => { ... }
❌ const [user, setUser] = useState<any>(null)
✅ const handleSubmit = (data: JobPostInput) => { ... }
✅ const [user, setUser] = useState<AuthUser | null>(null)
```

### Trap 3: Copy-pasting the country list (the original did this 5+ times)
```ts
// ❌ DO NOT add country list inline in a component
const countries = [
  { code: "US", name: "United States" },
  { code: "IN", name: "India" },
  // ... 200 more
]

// ✅ ALWAYS import from the single source of truth
import { COUNTRIES } from "@/lib/constants/countries"
```

### Trap 4: Using `alert()`, `window.confirm()`, `window.prompt()`
```tsx
// ❌ The original used these everywhere — never again
alert("Proposal submitted!")
if (window.confirm("Are you sure you want to delete?")) { ... }
const message = window.prompt("Enter message:")

// ✅ Replacements
import { toast } from "sonner"
toast.success("Proposal submitted!")

// For confirm dialogs: use components/shared/ConfirmDialog.tsx (shadcn AlertDialog)
// For prompts: use a proper Dialog with a form inside
```

### Trap 5: Using `step` state for navigation instead of routes
```tsx
// ❌ The original's entire dashboard was step-based (no URL changes, no back button)
const [step, setStep] = useState(1)
if (step === 1) return <Profile />
if (step === 2) return <PostJob />

// ✅ Use actual routes — users can bookmark, share, use browser back button
// app/(main)/jobs/post/page.tsx
// app/(main)/settings/page.tsx
```

### Trap 6: Plain-text passwords or weak auth
```ts
// ❌ The original stored passwords in plain text in MongoDB
const user = new User({ email, password }) // raw string!

// ✅ Always hash before saving
import bcryptjs from "bcryptjs"
const passwordHash = await bcryptjs.hash(password, 12)
const user = await db.user.create({ data: { email, passwordHash } })
```

### Trap 7: useEffect data fetching in Client Components
```tsx
// ❌ AI very commonly writes this (and the original did too)
"use client"
export function JobList() {
  const [jobs, setJobs] = useState([])
  useEffect(() => {
    fetch("/api/jobs").then(r => r.json()).then(setJobs)
  }, [])
}

// ✅ Server Component (most cases)
export default async function JobsPage() {
  const jobs = await db.job.findMany(...)
  return <JobList jobs={jobs} />
}

// ✅ TanStack Query (when you need reactive refetching)
const { data: jobs } = useQuery({ queryKey: ["jobs"], queryFn: fetchJobs })
```

### Trap 8: Missing `revalidatePath` after mutations
```ts
// ❌ Data in the UI won't reflect the change
await db.job.create(...)
return { data: { id: job.id } }

// ✅ Always revalidate the affected pages
await db.job.create(...)
revalidatePath("/jobs")
revalidatePath("/dashboard")
return { data: { id: job.id } }
```

### Trap 9: Not handling null after DB queries
```tsx
// ❌ Will crash if job not found
const job = await db.job.findUnique({ where: { id } })
return <JobDetail job={job} />   // job is Job | null — TypeScript will catch this

// ✅ Handle the null case
const job = await db.job.findUnique({ where: { id } })
if (!job) notFound()   // triggers not-found.tsx
return <JobDetail job={job} />
```

### Trap 10: Fetching inside loops (N+1 problem)
```ts
// ❌ The original AcceptedProposals did this — one request per job
for (const job of jobs) {
  const proposals = await fetch(`/api/proposals/${job._id}`)
}

// ✅ One query with includes
const proposals = await db.proposal.findMany({
  where: { job: { clientId: userId } },
  include: { job: true, freelancer: true }
})
```

### Trap 11: Wrong key in lists
```tsx
// ❌ Index as key — breaks on reorder/delete
jobs.map((job, i) => <JobCard key={i} job={job} />)

// ❌ Missing key entirely
jobs.map(job => <JobCard job={job} />)

// ✅ Always use stable unique ID
jobs.map(job => <JobCard key={job.id} job={job} />)
```

### Trap 12: Forgetting dark mode in custom styles
```tsx
// ❌ Hardcoded color — breaks in dark mode
<div className="bg-white text-gray-900" />
<div style={{ backgroundColor: "#ffffff" }} />

// ✅ Use semantic Tailwind classes that respect CSS variables
<div className="bg-background text-foreground" />
// shadcn's bg-background / text-foreground / bg-card / text-muted-foreground
// all automatically work in both light and dark mode
```

---

## 5. Forms — Always react-hook-form + Zod

```ts
// Step 1: lib/validations/proposal.ts
export const proposalSchema = z.object({
  coverLetter: z.string().min(100, "Cover letter must be at least 100 characters"),
  bidAmount: z.number().positive("Bid must be a positive number"),
  duration: z.string().min(1, "Select an estimated duration"),
})
export type ProposalInput = z.infer<typeof proposalSchema>
```

```tsx
// Step 2: components/proposals/ProposalForm.tsx
"use client"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { proposalSchema, type ProposalInput } from "@/lib/validations/proposal"
import { submitProposalAction } from "@/lib/actions/proposal.actions"

export function ProposalForm({ jobId }: { jobId: string }) {
  const form = useForm<ProposalInput>({ resolver: zodResolver(proposalSchema) })

  async function onSubmit(data: ProposalInput) {
    const result = await submitProposalAction({ ...data, jobId })
    if (result.error) toast.error(result.error)
    else toast.success("Proposal submitted!")
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        {/* FormField components here */}
      </form>
    </Form>
  )
}
```

---

## 6. Server Actions — Exact Pattern

```ts
// lib/actions/proposal.actions.ts
"use server"
import { db } from "@/lib/db"
import { getSession } from "@/lib/auth/session"
import { proposalSchema } from "@/lib/validations/proposal"
import { revalidatePath } from "next/cache"

type ActionResult<T> =
  | { data: T; error?: never }
  | { error: string; data?: never }

export async function submitProposalAction(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  // 1. Auth
  const session = await getSession()
  if (!session) return { error: "Not authenticated" }
  if (session.role !== "FREELANCER") return { error: "Only freelancers can submit proposals" }

  // 2. Validate
  const parsed = proposalSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  // 3. Business rules
  const { jobId, ...rest } = parsed.data as ProposalInput & { jobId: string }
  const existing = await db.proposal.findUnique({
    where: { jobId_freelancerId: { jobId, freelancerId: session.userId } }
  })
  if (existing) return { error: "You already submitted a proposal for this job" }

  // 4. DB
  try {
    const proposal = await db.proposal.create({
      data: { ...rest, jobId, freelancerId: session.userId }
    })
    revalidatePath(`/jobs/${jobId}`)
    revalidatePath("/proposals")
    return { data: { id: proposal.id } }
  } catch (err) {
    console.error("[submitProposalAction]", err)
    return { error: "Failed to submit proposal. Please try again." }
  }
}
```

**Rules — no exceptions:**
- `"use server"` at top
- Input is `unknown` — never trust client data
- Auth check → business rule check → validate → DB
- Return `{ data }` or `{ error }` — never throw to client
- Call `revalidatePath()` for every page affected by the mutation
- Log errors with `[actionName]` prefix

---

## 7. Zustand — What It Does and Doesn't Manage

```ts
// ✅ Correct Zustand usage — UI state only
const { sidebarOpen, toggleSidebar } = useUIStore()
const { user } = useAuthStore()           // display name, avatar, role (not the JWT)
const { unreadCount } = useMessageStore()

// ❌ Wrong Zustand usage — this is server data, use TanStack Query
const { jobs, fetchJobs } = useJobStore()

// ❌ Never store the JWT token in Zustand
useAuthStore.setState({ token: jwt })     // NEVER — token lives in httpOnly cookie only
```

Zustand auth store persists to `localStorage` (safe — only display info, no credentials):
```ts
export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({ user: null, setUser: (user) => set({ user }), clearUser: () => set({ user: null }) }),
    { name: "auth-user" }
  )
)
```

---

## 8. Styling — Tailwind Rules

- `cn()` for all conditional classes — never string concatenation
- Mobile-first — base = mobile, add `md:` `lg:` for larger screens
- Use semantic shadcn CSS variable classes for anything that needs dark mode:
  - `bg-background` / `bg-card` / `bg-muted`
  - `text-foreground` / `text-muted-foreground`
  - `border-border`
- Never `style={{}}` prop unless absolutely unavoidable
- No arbitrary values (`w-[347px]`) unless truly one-off

```tsx
// ✅ Dark-mode-safe + conditional classes
<div className={cn(
  "rounded-lg border bg-card p-4 transition-shadow",
  isActive && "ring-2 ring-primary",
  isDisabled && "opacity-50 pointer-events-none"
)} />
```

### Tailwind v4 Specifics (different from v3)

**No `tailwind.config.js` for dark mode.** Tailwind v4 uses CSS `@custom-variant`:
```css
/* Already in app/globals.css from v0 — DO NOT remove */
@custom-variant dark (&:is(.dark *));
```
next-themes adds the `dark` class to `<html>`. This variant picks it up automatically.

**No `darkMode: 'class'` config needed** — that's Tailwind v3. Removing it.

**Imports in globals.css** (order matters):
```css
@import 'tailwindcss';        /* must be first */
@import 'tw-animate-css';     /* animation utilities */
```

**PostCSS config** uses `@tailwindcss/postcss` not `tailwindcss`:
```js
// postcss.config.mjs
export default { plugins: { '@tailwindcss/postcss': {} } }
```

---

## 9. Constants — The Country List Fix

The original copy-pasted ~200 countries into every component that needed them (~5 files).

```ts
// lib/constants/countries.ts  ← ONE file
export const COUNTRIES = [
  { code: "AF", name: "Afghanistan" },
  { code: "AL", name: "Albania" },
  // ... all countries
] as const

export type CountryCode = typeof COUNTRIES[number]["code"]

export function getCountryName(code: string): string {
  return COUNTRIES.find(c => c.code === code)?.name ?? code
}
```

```tsx
// Every component that needs countries
import { COUNTRIES } from "@/lib/constants/countries"

<Select>
  {COUNTRIES.map(c => (
    <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
  ))}
</Select>
```

---

## 10. AI Prompt Template (Paste at Start of Every Session)

```
You are building a Next.js (App Router) freelance marketplace called FreelanceHub.
Stack: Next.js 16, React 19, Tailwind v4, shadcn/ui, Prisma + PostgreSQL, Zustand, TanStack Query.
Follow these rules strictly:

COMPONENT RULES:
- Default to Server Components. Add "use client" only for hooks/interactivity.
- Never fetch data with useEffect in a Client Component — use Server Components or TanStack Query.
- Shared components (used in 2+ features) → components/shared/. Feature-specific → feature folder.
- Never create a duplicate of an existing component in another folder.
- Providers (TanStack Query, etc.) → components/providers/.

TYPESCRIPT:
- No `any` types. Ever. Use Zod-inferred types or Prisma payload types.
- No `@ts-ignore`. Fix the type.
- Use Prisma.ModelGetPayload<{include: ...}> for DB object types.
- Import types with `import type { ... }` where possible.

FORMS & MUTATIONS:
- All forms: react-hook-form + zodResolver. Schema in lib/validations/.
- All mutations: Server Actions in lib/actions/ returning { data } | { error }.
- Input is always `unknown` in Server Actions — validate with Zod inside.
- Always call revalidatePath() after DB mutations.
- Never use alert(), window.confirm(), window.prompt() — use sonner toasts and shadcn Dialog.

STYLING:
- Use bg-background, bg-card, text-foreground, text-muted-foreground for dark-mode-safe colors.
- Never use raw Tailwind color classes (bg-white, text-gray-900) — they break dark mode.
- Use cn() from @/lib/utils for all conditional className logic.
- Always include dark: variants on any status badge colors.
- Card hover pattern: shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300

CONVENTIONS:
- Import countries from lib/constants/countries.ts — never inline the list.
- Always handle null from DB queries — call notFound() when required.
- Use stable unique IDs (never array index) as React keys.
- Always use @/ import alias, never relative paths across folders.
- Zustand for UI state only — never store JWTs or server data in Zustand.
```

---

## 11. Git Conventions

```
<type>(<scope>): <description>

Types:  feat | fix | refactor | chore | docs | test
Scopes: auth | jobs | proposals | contracts | messages | freelancers | admin | profile | db | ui

feat(jobs): add category/subcategory filter with nuqs
fix(auth): hash password before storing — was plain text
refactor(shared): extract country list to lib/constants/countries.ts
chore(db): add composite index on proposals jobId+freelancerId
```
