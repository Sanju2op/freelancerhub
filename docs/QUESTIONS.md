# QUESTIONS.md
> Decisions and open questions that affect how you build.
> Several are now answered by the v0 design code.
> Status: ✅ Decided | ❓ Still open | ⚠️ Needs your input

---

## ✅ DECIDED (from v0 code and prior conversation)

### Q1: App name?
**FreelanceHub** — set in `app/layout.tsx` metadata in v0.
```ts
title: 'FreelanceHub - Find the Right Freelancer'
```
If you want to change this, do it in Phase 0 before any code references it.

**Your call:** Keep FreelanceHub or rename? ___________

---

### Q3: Which Postgres host?
**Neon** — documented in DEPLOYMENT.md, free tier (0.5 GB).
DB branching: use `dev` branch locally, `main` branch in production.

---

### Q7: File uploads?
**UploadThing** — confirmed. Free 2 GB. Already in Phase 0 setup.

---

### Q10: Dark mode?
**Yes** — `next-themes` with system default. Implemented in Phase 2 (ThemeToggle).
Dark mode bug in v0 (green → white) fixed in DESIGN.md Section 1 and TASKS.md P2-6.

---

### Q6: Real-time messaging or polling?
**Polling (5 seconds) for v1.** WebSockets (Pusher/Ably) in v2.
Phase 9 implements polling via `useEffect` + TanStack Query `refetch`.

---

## ⚠️ NEEDS YOUR INPUT (answer before the relevant phase)

### Q2: Single role per account or role-switching?
The v0 sidebar already has separate nav configs per role, and separate dashboard pages.
The schema has `role: Role` (enum) on User — one role per account.

- [ ] **One role per account** (current plan — simpler, stick with it)
- [ ] **Role switching** (significant extra work — permissions, UI state, schema changes)

**Recommendation:** Keep one role. Real Upwork allows switching but that's a v2 feature.
**Your decision:** ___________

---

### Q4: Email verification required on register?
v0 has the multi-step register UI ready. Step 2 is the email verify step (OTP using `input-otp`
which is already in the package.json).

- [ ] **Yes** — 6-digit code sent via Resend, must verify before account created
- [ ] **No** — skip verification for now, straight to dashboard

**Recommendation:** Yes. The `input-otp` package is already there, Resend is already set up.
It's ~2 hours of work and makes the app feel real. Use `onboarding@resend.dev` in dev
(no domain verification needed).

**Your decision:** ___________

---

### Q5: Skills — freeform or controlled list?
The category seed in Phase 3 gives each subcategory a skill list.
The TagInput combobox can: (a) only allow from that list, or (b) allow creating new ones.

- [ ] **Controlled only** — must pick from subcategory skill list
- [ ] **Hybrid** — suggest from list, allow adding new skills (current plan in TASKS.md)

**Recommendation:** Hybrid. Keeps DB clean (shared `Skill` table) without blocking users.
**Your decision:** ___________

---

### Q8: Proposal limit per job?
- [ ] **No limit** — anyone can submit unlimited proposals (current plan)
- [ ] **Max proposals per job** — e.g., 15 max before job closes to new proposals

**Recommendation:** No limit for v1. Add a `maxProposals` field to Job in v2.
**Your decision:** ___________

---

### Q9: Route structure — confirm before Phase 1

Current plan uses Next.js route groups:
```
app/(auth)/login          → /login
app/(auth)/register       → /register
app/(main)/dashboard      → /dashboard
app/(main)/jobs           → /jobs
app/(main)/jobs/[id]      → /jobs/[id]
app/(main)/contracts      → /contracts
app/(main)/messages       → /messages
app/(main)/freelancers    → /freelancers
app/(main)/settings       → /settings
app/(admin)/login         → /admin/login
app/(admin)/dashboard     → /admin/dashboard
```

v0 used `/browse-jobs` and `/dashboard/freelancer` — we're NOT keeping those paths.
The route group approach (parentheses folders) gives cleaner URLs.

Anything you want to change? ___________

---

### Q11: What to do with the old repo (Sanju2op/upwork_clone)?
- [ ] Keep archived as-is
- [ ] Add a note in the old README pointing to the new repo + badge

**Recommendation:** Add a "⚠️ Archived — rebuilt with modern stack at [link]" banner to
the old README once the new repo is live. Shows growth on your GitHub profile.

**Your decision:** ___________

---

### Q12: Currency — Indian Rupees or USD?
v0 uses ₹ (IndianRupee icon from lucide-react) throughout — `₹15,000`, `₹1,500/hr`.
The mock data mixes USD and ₹.

- [ ] **₹ only** — Indian market focus
- [ ] **Configurable** — store currency code on User, format accordingly
- [ ] **USD only** — global market

**Recommendation:** ₹ only for v1 to keep it simple. The `formatCurrency()` helper in
`lib/utils.ts` can always be extended later. Consistent with the IndianRupee icon
already used in v0's ProposalForm.

**Your decision:** ___________

---

## Decisions Log

| # | Question | Decision | Date |
|---|---|---|---|
| Q1 | App name | FreelanceHub (from v0) | — |
| Q2 | Role switching | | |
| Q3 | Postgres host | Neon | — |
| Q4 | Email verify | | |
| Q5 | Skills control | | |
| Q6 | Messaging | Polling 5s | — |
| Q7 | File uploads | UploadThing | — |
| Q8 | Proposal limit | | |
| Q9 | Route structure | Confirmed above | — |
| Q10 | Dark mode | Yes — next-themes | — |
| Q11 | Old repo | | |
| Q12 | Currency | | |
