# DESIGN.md
> UI/UX Design System for FreelanceHub
> Built from the v0.dev baseline. Guided by "The Easy Way to Fix Boring UIs" (Sajid).
> Every pattern here has a real code example pulled from the existing v0 screens.

---

## 0. The Core Design Philosophy

The entire visual system follows one idea from the video: **depth beats decoration**.

Instead of gradients, illustrations, or complex animations — use **3–4 shades of the same
color** stacked as layers, and **multi-layer shadows** that simulate real light. The result
looks expensive with almost no effort.

**The two-step rule:**
1. Layer backgrounds — darker base, lighter as elements stack higher
2. Combine a soft dark shadow (bottom) with a light inset highlight (top) on every
   elevated surface

This is already implemented in the v0 globals.css. This document shows you how to use it.

---

## 1. Color System (CSS Variables)

The project uses **OKLCH** color space for perceptually uniform colors. Do not change
these to hex — OKLCH gives better dark/light consistency.

### Light Mode (`:root`)

```css
/* Page backgrounds — darker base, lighter as things stack higher */
--background:          oklch(0.965 0.002 264)   /* page bg — slightly cool gray */
--background-elevated: oklch(0.98  0.001 264)   /* one level up from page */
--card:                oklch(1     0     0)     /* cards sit on top — pure white */
--muted:               oklch(0.955 0.003 264)   /* sections, tags, inactive areas */

/* Text */
--foreground:          oklch(0.13  0.028 285)   /* primary text — near black */
--muted-foreground:    oklch(0.45  0.02  264)   /* secondary text — medium gray */

/* Brand (green) */
--primary:             oklch(0.627 0.194 149)   /* #16a34a equivalent in OKLCH */
--primary-foreground:  oklch(1     0     0)     /* white text on primary */

/* Borders */
--border:              oklch(0.90  0.004 286)   /* default border — subtle */
```

### Dark Mode (`.dark`)

```css
--background:    oklch(0.145 0 0)   /* very dark gray — NOT pure black */
--card:          oklch(0.145 0 0)   /* same as bg in dark (depth via shadow) */
--muted:         oklch(0.269 0 0)   /* elevated surface in dark */
--border:        oklch(0.269 0 0)   /* same as muted in dark */

/* ⚠️  KNOWN ISSUE — dark mode primary is white, not green */
--primary:       oklch(0.985 0 0)   /* white — generic shadcn dark mode default */
```

### Fixing Dark Mode to Keep Green

The v0 output uses the generic shadcn dark mode which replaces green with white. Fix this
in `app/globals.css` to keep brand color consistent in both modes:

```css
.dark {
  /* Override to keep green brand in dark mode */
  --primary:          oklch(0.55 0.17 149);   /* slightly desaturated green for dark */
  --primary-foreground: oklch(1 0 0);
  --secondary:        oklch(0.15 0.015 149);  /* very dark green tint */
  --secondary-foreground: oklch(0.9 0.05 149);
  --sidebar-primary:  oklch(0.55 0.17 149);
  --ring:             oklch(0.55 0.17 149);
}
```

### Tailwind Color Classes to Use

Always use **semantic CSS variable classes** — never raw Tailwind color classes
(`green-600`, `gray-100`) directly. These don't adapt to dark mode.

| Purpose | Class to use | Never use |
|---|---|---|
| Page background | `bg-background` | `bg-white`, `bg-gray-50` |
| Card surface | `bg-card` | `bg-white` |
| Elevated section | `bg-muted` or `bg-muted/50` | `bg-gray-100` |
| Primary text | `text-foreground` | `text-gray-900` |
| Secondary text | `text-muted-foreground` | `text-gray-500` |
| Brand accent | `text-primary`, `bg-primary` | `text-green-600` |
| Tinted accent area | `bg-primary/10` | `bg-green-50` |
| Borders | `border-border` or `border-border/50` | `border-gray-200` |

---

## 2. The Shadow System

This is the most impactful part of the design. Every card/panel/surface uses **multi-layer
box shadows** — a light inset highlight on top (simulates light hitting from above) + a
soft dark shadow below (gives depth).

All shadow utilities are in `app/globals.css` under `@layer utilities`.

### Shadow Classes Reference

```
shadow-card         → standard card — small elevation, used on 90% of cards
shadow-card-hover   → card on hover — more lift, more blur
shadow-elevated     → sidebar, navbar, modals — strong elevation
shadow-soft         → subtle — inputs background, small badges  
shadow-soft-hover   → small elements on hover
shadow-inset        → pressed INTO the page — inputs, stats strip, progress bars
shadow-panel        → large content panels — between card and elevated
shadow-panel-hover  → panels on hover
```

### What each looks like (simplified)

```css
/* shadow-card: the workhorse — use on every card */
box-shadow:
  inset 0 1px 1px rgba(255,255,255,0.6),   /* ← top light highlight */
  0 1px 1px rgba(0,0,0,0.03),              /* ← very tight bottom */
  0 2px 4px rgba(0,0,0,0.05),              /* ← medium lift */
  0 6px 12px rgba(0,0,0,0.06);             /* ← soft diffuse */

/* shadow-inset: for inputs and recessed areas */
box-shadow:
  inset 0 2px 4px rgba(0,0,0,0.05),        /* ← pressed down from top */
  inset 0 1px 2px rgba(0,0,0,0.03);

/* shadow-elevated: for navbar, sidebar */
box-shadow:
  inset 0 1px 0 rgba(255,255,255,0.8),     /* ← strong top highlight */
  0 1px 2px rgba(0,0,0,0.08),
  0 4px 8px rgba(0,0,0,0.08);
```

### When to use which shadow

| Element | Shadow Class |
|---|---|
| Job cards, feature cards, stat cards | `shadow-card` + `hover:shadow-card-hover` |
| Sidebar | `shadow-elevated` |
| Top navbar | `shadow-soft` |
| Auth cards (login, register) | `shadow-elevated` |
| Large content panels | `shadow-panel` |
| Input fields | `shadow-inset` |
| Stats strip (recessed) | `shadow-inset` (applied to section) |
| Skill/tag badges | `shadow-soft` |
| Dropdown menus | `shadow-elevated` |

### The Card Hover Pattern

Every interactive card in the project uses this exact combination:

```tsx
<Card className="transition-all duration-300 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 border-border/50">
```

Three things happen on hover:
1. Shadow increases (`shadow-card` → `shadow-card-hover`)
2. Card lifts by 2px (`-translate-y-0.5`)
3. Smooth transition (`duration-300`)

This is used on: `JobCard`, `BrowseJobCard`, `StatsCard`, `FeatureCard`.
Use it on every new card component you build.

### ⚠️ Shadow Behavior in Dark Mode

The current inset white shadows (`rgba(255,255,255,0.6)`) are invisible in dark mode
because card backgrounds are dark. In dark mode, depth comes from the background
color difference between `--muted` and `--card`, and from the outset shadows.

For dark mode, add a `dark:` override on cards that rely heavily on inset highlights:

```tsx
<Card className="shadow-card dark:shadow-none dark:border dark:border-border/60" />
```

Or define dark-mode shadow variables in globals.css:

```css
.dark {
  --shadow-color-light: rgba(255, 255, 255, 0.04);  /* barely visible */
  --shadow-color-dark:  rgba(0, 0, 0, 0.4);
  --shadow-color-dark-hover: rgba(0, 0, 0, 0.55);
}
```

---

## 3. Typography

**Font:** Inter (loaded in layout.tsx via `next/font/google`)

```tsx
// app/layout.tsx
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
```

### Type Scale in Use

| Element | Classes |
|---|---|
| Page H1 | `text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground` |
| Section H2 | `text-2xl sm:text-3xl font-bold tracking-tight text-foreground` |
| Card title | `text-lg font-semibold text-foreground` |
| Stat number | `text-2xl font-bold text-foreground` (or `text-3xl sm:text-4xl` on landing) |
| Body text | `text-sm leading-relaxed text-muted-foreground` |
| Caption / meta | `text-xs text-muted-foreground` |
| Navigation label | `text-sm font-medium` |
| Badge / tag | `text-xs font-medium` |

### Text Utilities from v0

```tsx
/* Prevents text orphans — use on headings */
className="text-balance"

/* Prevents awkward line breaks in body copy */
className="text-pretty"

/* Truncate long job descriptions to 2 lines */
className="line-clamp-2 text-sm text-muted-foreground"

/* Truncate to 3 lines for card previews */
className="line-clamp-3 text-sm text-muted-foreground"
```

---

## 4. Layout Principles

### Page Background Layering (The 3-Level Stack)

```
Level 0: bg-background         → page, body
Level 1: bg-card / bg-sidebar  → sidebar, navbar, cards (lighter than bg)
Level 2: bg-primary/10         → icon containers, selected states, tag pills
Level 3: bg-primary            → primary buttons, active indicators
```

In dark mode, the levels are:
```
Level 0: bg-background (oklch 0.145) → darkest
Level 1: bg-muted / bg-sidebar       → one step lighter (oklch 0.205–0.269)
Level 2: bg-primary/10               → faint tint
Level 3: bg-primary                  → brand color
```

This means: **never use `bg-white` directly** — use `bg-card`. The card variable is
white in light mode and dark gray in dark mode.

### Max Width Container

All pages use the same max-width:
```tsx
<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
```

For centered single-column pages (auth, job post form):
```tsx
<div className="mx-auto max-w-[480px]">  /* auth cards */
<div className="mx-auto max-w-[720px]">  /* forms */
```

### App Shell (Authenticated Pages)

```
┌──────────────────────────────────────────────────────────┐
│ Sidebar (w-60, fixed, shadow-elevated, bg-sidebar)       │
│ ├─ Logo (h-16, border-b border-border/50)                │
│ ├─ User info (p-4, border-b)                             │
│ ├─ Nav items (flex-1, p-3, space-y-1)                    │
│ └─ Footer (border-t, p-4)                                │
├──────────────────────────────────────────────────────────┤
│ TopNavbar (h-16, sticky, shadow-soft, bg-card, border-b) │
├──────────────────────────────────────────────────────────┤
│ Main content (pl-60 on desktop, p-6)                     │
└──────────────────────────────────────────────────────────┘
```

---

## 5. Component Patterns (From the v0 Code)

### 5a. Cards

The standard card pattern — copy this exactly:

```tsx
<Card className="transition-all duration-300 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 border-border/50">
  <CardContent className="p-6">
    {/* content */}
  </CardContent>
</Card>
```

For primary-tinted variant (used on highlight stat cards):
```tsx
<Card className="border-primary/20 bg-primary/5 shadow-card hover:shadow-card-hover transition-all duration-300">
```

### 5b. Skill / Tag Badges

The v0 uses custom spans instead of the Badge component for skill tags (more control):
```tsx
<span className="px-2.5 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full">
  React
</span>
```

For status badges (Pending, Accepted, etc.) use the shadcn `Badge`:
```tsx
<Badge variant="secondary" className="text-xs">Pending</Badge>
```

Status-specific badge classes (add to globals.css or use inline):
```tsx
/* Pending */    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
/* Accepted */   "bg-green-100  text-green-700  dark:bg-green-900/30  dark:text-green-400"
/* Rejected */   "bg-red-100    text-red-700    dark:bg-red-900/30    dark:text-red-400"
/* In Progress */"bg-blue-100   text-blue-700   dark:bg-blue-900/30   dark:text-blue-400"
/* Completed */  "bg-gray-100   text-gray-600   dark:bg-gray-800      dark:text-gray-400"
/* Withdrawn */  "bg-gray-100   text-gray-500   dark:bg-gray-800      dark:text-gray-400"
```

### 5c. Navigation Sidebar

Active state uses left border + tinted background:
```tsx
isActive
  ? "border-l-2 border-primary bg-primary/10 text-primary"
  : "text-muted-foreground hover:bg-accent hover:text-foreground"
```

Full nav item:
```tsx
<Link
  href={item.href}
  className={cn(
    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
    isActive
      ? "border-l-2 border-primary bg-primary/10 text-primary"
      : "text-muted-foreground hover:bg-accent hover:text-foreground"
  )}
>
  <item.icon className="h-5 w-5" />
  {item.label}
</Link>
```

### 5d. Top Navbar

```tsx
<header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/50 bg-card px-6 shadow-soft">
```

Key classes: `sticky top-0 z-30`, `bg-card` (not bg-background), `shadow-soft`,
`border-b border-border/50`.

Landing navbar adds blur:
```tsx
<header className="sticky top-0 z-50 border-b border-border/50 bg-card/95 backdrop-blur shadow-soft supports-[backdrop-filter]:bg-card/80">
```

### 5e. Input Fields

All inputs use `shadow-inset` to appear pressed into the page:
```tsx
<Input className="h-11 shadow-inset" />
<Textarea className="resize-none shadow-inset" />
```

The `h-11` (44px) gives inputs a comfortable tap target on mobile.

For inputs with a prefix icon:
```tsx
<div className="relative">
  <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
  <Input className="pl-9 shadow-inset" />
</div>
```

### 5f. Primary Buttons

```tsx
/* Standard primary */
<Button>Submit Proposal</Button>

/* Full width (forms) */
<Button className="w-full h-11 text-base font-semibold">Create Account</Button>

/* Outline green (secondary CTA — landing page) */
<Button variant="outline" className="border-primary text-primary hover:bg-primary/5 hover:text-primary">
  Find Work
</Button>
```

### 5g. Role Toggle (Register Page)

The pill-style role selector from register page — use this pattern for any binary toggle:
```tsx
<div className="flex p-1 bg-muted rounded-full">
  <button
    type="button"
    onClick={() => setRole("client")}
    className={cn(
      "flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-sm font-medium transition-all",
      role === "client"
        ? "bg-primary text-primary-foreground shadow-sm"
        : "text-muted-foreground hover:text-foreground"
    )}
  >
    <Briefcase className="w-4 h-4" />
    I'm a Client
  </button>
  <button type="button" onClick={() => setRole("freelancer")} className={cn(...)}>
    <User className="w-4 h-4" />
    I'm a Freelancer
  </button>
</div>
```

### 5h. Stats/Metrics Strip (Inset Section)

The landing stats section uses `shadow-inset` to push the strip "into" the page:
```tsx
<section className="border-y border-border/50 bg-muted/50 shadow-inset">
  <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
      {stats.map(stat => (
        <div key={stat.label} className="text-center">
          <p className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {stat.value}
          </p>
          <p className="mt-2 text-sm font-medium text-muted-foreground">
            {stat.label}
          </p>
        </div>
      ))}
    </div>
  </div>
</section>
```

### 5i. Auth Page Decorative Backgrounds

Both login and register use blurred color blobs as background decoration:
```tsx
{/* Decorative blobs — behind the card */}
<div className="absolute inset-0 overflow-hidden pointer-events-none">
  <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
  <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl" />
  <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-primary/3 rounded-full blur-2xl" />
</div>
```

### 5j. Hero Grid Background Pattern

The landing hero uses a CSS grid pattern overlay:
```tsx
<div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:64px_64px]" />
```

This is a subtle grid of hairlines. Use `#80808008` (very low opacity) — too high and
it dominates the hero.

### 5k. Icon Containers

Small icon containers appear consistently throughout:
```tsx
/* Primary tinted — for feature/stat icons */
<div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
  <Icon className="h-6 w-6 text-primary" />
</div>

/* Muted — for secondary info icons */
<div className="p-2 rounded-lg bg-muted">
  <Clock className="h-5 w-5 text-muted-foreground" />
</div>
```

### 5l. User Avatar (Initials Fallback)

```tsx
/* In sidebar user block */
<div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
  SL  {/* initials */}
</div>

/* In navbar dropdown */
<div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
  {user.initials}
</div>
```

---

## 6. Screen-by-Screen Notes

What exists in v0, what needs to be built, and specific UI notes for each.

### Landing Page ✅ (exists in v0)
Components: `Navbar`, `Hero`, `Stats`, `Features`, `Footer`

**What to improve when building for real:**
- Add `ThemeToggle` to the landing `Navbar` (not in v0 version)
- Hero: consider adding a subtle mockup screenshot or dashboard preview below the CTAs
- Stats: the numbers are hardcoded — make them dynamic from DB in v2

### Login Page ✅ (exists in v0)
`app/login/page.tsx` — full implementation, needs only the real `loginAction` wired up.

**Missing from v0:**
- `ThemeToggle` button (top-right of the page, outside the card)
- Wire up `react-hook-form` + Zod

### Register Page ✅ (exists in v0)
`app/register/page.tsx` — role toggle + form, needs the multi-step flow added.

**v0 has step 1+3 combined** (role + form on one page). You need to split into 3 steps:
1. Role select cards (large clickable cards, not the pill toggle)
2. Email verify (OTP input — `input-otp` is already in package.json)
3. Profile form (role-aware fields)

The pill toggle stays for quick switching on step 1, but make the cards bigger and
more prominent — they're the first thing the user sees.

### Freelancer Dashboard ✅ (exists in v0)
`app/dashboard/freelancer/page.tsx` + `components/dashboard/sidebar.tsx`

**Wire up:** Replace hardcoded data with real DB queries.

### Client Dashboard ✅ (exists in v0)
`app/dashboard/client/page.tsx` + `components/dashboard/client-sidebar.tsx`

### Browse Jobs ✅ (exists in v0)
`app/browse-jobs/page.tsx` + `components/browse/`

**What to improve:**
- Wire `nuqs` for URL-synced filters (currently local state only)
- Add category/subcategory cascading selects to filter sidebar
- The filter sidebar in v0 uses local state — replace with `nuqs` `useQueryState`

### Job Detail ✅ (exists in v0)
`app/jobs/[id]/page.tsx` — detail + proposal sidebar

**Missing from v0:**
- Client view (showing proposals list on the same page)
- The `hasSubmitted` flag from real DB

### Screens still to build (no v0 baseline):
- Proposals list page (My Proposals for freelancer)
- Contracts page + dual completion UI
- Messages page (conversation list + thread)
- Freelancers/talent marketplace
- Settings/profile edit
- Post a Job (multi-step form)
- Admin panel

For these, use the existing v0 components as reference for patterns and replicate the
same card/shadow/color system.

---

## 7. Responsive Rules

### Breakpoints (Tailwind defaults)
```
sm: 640px   md: 768px   lg: 1024px   xl: 1280px
```

### Sidebar behavior
```tsx
/* Desktop: fixed left sidebar, main content offset */
<aside className="fixed left-0 top-0 z-40 h-screen w-60 ...">  {/* visible */}
<main className="ml-60 ...">

/* Mobile: sidebar hidden, toggled via Sheet */
<aside className="hidden md:flex ...">
<MobileSidebar />   {/* Sheet trigger in navbar */}
```

### Common responsive patterns in the codebase

```tsx
/* CTA buttons: stack on mobile, inline on sm+ */
<div className="flex flex-col items-center gap-4 sm:flex-row">

/* Stats: single column → 3 columns */
<div className="grid grid-cols-1 gap-8 sm:grid-cols-3">

/* Features: single → 3 columns */
<div className="grid grid-cols-1 gap-6 md:grid-cols-3">

/* Dashboard stats: 1 col → 2 col → 4 col */
<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

/* Job detail: stacked → two-column */
<div className="grid gap-8 lg:grid-cols-[1fr_340px]">

/* Hide on mobile, show desktop */
<span className="hidden md:inline-block">

/* Show on mobile only */
<button className="md:hidden">
```

---

## 8. Dark Mode Checklist

When building any new component, verify these:

- [ ] Uses `bg-background` / `bg-card` / `bg-muted` — not raw colors
- [ ] Uses `text-foreground` / `text-muted-foreground` — not raw colors
- [ ] Uses `border-border` — not `border-gray-200`
- [ ] Skill tags: `bg-primary/10 text-primary` — works in both modes
- [ ] Status badges: include `dark:` variants for each status color
- [ ] Inset shadows: consider adding `dark:shadow-none dark:border dark:border-border/60`
   on cards that rely on inset white highlights
- [ ] Hero grid pattern: `#80808008` is visible in both modes (test it)
- [ ] Decorative blobs: `bg-primary/5` works in both modes
- [ ] ThemeToggle is accessible and in the navbar

---

## 9. Globals.css — The Final Version to Use

Use `app/globals.css` from the v0 zip as your base. It already has:
- All CSS variables (light + dark)
- `@theme inline` block for Tailwind v4
- Custom shadow utilities in `@layer utilities`
- Inter font variable

**Changes to make before using:**
1. Fix dark mode primary to keep green (see Section 1)
2. Add dark mode shadow variable overrides (see Section 2)
3. Add `suppressHydrationWarning` to `<html>` in layout.tsx (for next-themes)
4. Add ThemeProvider wrapper to layout.tsx

```tsx
// app/layout.tsx — full version
import { ThemeProvider } from "next-themes"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
```

---

## 10. What's Already Done vs What to Build

### From v0 — copy directly into your project structure:

| v0 file | Goes to (your project) |
|---|---|
| `app/globals.css` | `app/globals.css` (with the 3 fixes from Section 9) |
| `app/layout.tsx` | `app/layout.tsx` (add ThemeProvider + QueryProvider) |
| `app/login/page.tsx` | `app/(auth)/login/page.tsx` |
| `app/register/page.tsx` | `app/(auth)/register/page.tsx` (split into 3 steps) |
| `components/landing/navbar.tsx` | `components/landing/Navbar.tsx` (add ThemeToggle) |
| `components/landing/hero.tsx` | `components/landing/Hero.tsx` |
| `components/landing/features.tsx` | `components/landing/Features.tsx` |
| `components/landing/stats.tsx` | `components/landing/Stats.tsx` |
| `components/landing/footer.tsx` | `components/landing/Footer.tsx` |
| `components/dashboard/sidebar.tsx` | `components/layout/Sidebar.tsx` |
| `components/dashboard/top-navbar.tsx` | `components/layout/Navbar.tsx` |
| `components/dashboard/stats-card.tsx` | `components/dashboard/StatCard.tsx` |
| `components/dashboard/job-card.tsx` | `components/jobs/JobCard.tsx` |
| `components/dashboard/client-job-card.tsx` | `components/jobs/ClientJobCard.tsx` (fix dark badges) |
| `components/dashboard/proposal-table.tsx` | `components/proposals/ProposalTable.tsx` (fix dark badges) |
| `components/dashboard/received-proposals-table.tsx` | `components/proposals/ReceivedProposalsTable.tsx` (fix dark badges) |
| `components/browse/browse-job-card.tsx` | `components/jobs/BrowseJobCard.tsx` |
| `components/browse/job-filter-sidebar.tsx` | `components/jobs/JobFilters.tsx` (add nuqs) |
| `components/jobs/job-detail-sidebar.tsx` | `components/jobs/JobDetailSidebar.tsx` |
| `components/jobs/proposal-form.tsx` | `components/proposals/ProposalForm.tsx` (add hook-form) |
| `components/ui/*` | `components/ui/*` (all shadcn components) |
| `lib/utils.ts` | `lib/utils.ts` (extend with formatCurrency, timeAgo, formatDate) |
| `public/*` | `public/*` |

### Still to build (no v0 baseline):

**Providers**
- `components/providers/QueryProvider.tsx` — TanStack Query wrapper (see TASKS.md P0-11b)

**Shared**
- `components/shared/ThemeToggle.tsx`
- `components/shared/StatusBadge.tsx` — uses dark-aware status config
- `components/shared/ConfirmDialog.tsx` — shadcn AlertDialog wrapper
- `components/shared/EmptyState.tsx` — illustration + message + CTA button
- `components/shared/TagInput.tsx` — combobox + skill autocomplete

**Feature components**
- `components/proposals/ProposalCard.tsx`
- `components/contracts/ContractCard.tsx`
- `components/contracts/CompletionConfirm.tsx` — dual-confirm UI
- `components/freelancers/FreelancerCard.tsx`
- `components/freelancers/ContactDialog.tsx`
- `components/messages/ConversationList.tsx`
- `components/messages/MessageThread.tsx`
- `components/messages/MessageInput.tsx`
- `components/auth/RoleSelect.tsx`
- `components/auth/EmailVerifyForm.tsx`
- `components/auth/RegisterForm.tsx`

**Pages**
- `app/(auth)/register/page.tsx` — 3-step split
- `app/(main)/proposals/page.tsx`
- `app/(main)/contracts/page.tsx`
- `app/(main)/contracts/[id]/page.tsx`
- `app/(main)/freelancers/page.tsx`
- `app/(main)/messages/page.tsx`
- `app/(main)/messages/[conversationId]/page.tsx`
- `app/(main)/settings/page.tsx`
- `app/(main)/profile/[userId]/page.tsx`
- `app/(admin)/` — all admin screens

### Pattern to follow for new screens

Copy the card + shadow + color pattern from any existing v0 component. Every new
screen should feel identical to what v0 generated — same card border opacity, same
hover lift, same muted-foreground for secondary text.

The one-liner test: **if you can screenshot a new component next to a v0 component and
they look like they came from the same design file — you've matched the system.**
