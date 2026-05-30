<div align="center">

# FreelanceHub
### A full-stack freelance marketplace — Next.js 15, PostgreSQL, TypeScript

[![Next.js](https://img.shields.io/badge/Next.js_15-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma)](https://prisma.io/)
[![Deployed on Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?style=flat-square&logo=vercel)](https://vercel.com/)

**[Live Demo](https://your-app.vercel.app)** · **[Previous Version (MERN)](https://github.com/Sanju2op/upwork_clone)**

*A ground-up rebuild — same product, modern stack, production-ready.*

</div>

---

## What Is This?

FreelanceHub is a full-stack freelance marketplace where **clients post jobs** and **freelancers submit proposals**, negotiate, contract, and track project completion.

This is a complete rebuild of my [original MERN version](https://github.com/Sanju2op/upwork_clone) — every feature carried forward, architecture rebuilt from scratch. The rebuild was deliberate: the original used Create React App, Bootstrap, plain-text passwords, Multer saving to local disk, copy-pasted country lists across 5 files, and `window.alert()` for every user interaction. This version fixes all of that.

---

## Screenshots

| | Light Mode | Dark Mode |
|---|---|---|
| **Landing** | ![Landing Light](./docs/screenshots/landing-light.png) | ![Landing Dark](./docs/screenshots/landing-dark.png) |
| **Browse Jobs** | ![Jobs Light](./docs/screenshots/jobs-light.png) | ![Jobs Dark](./docs/screenshots/jobs-dark.png) |
| **Dashboard** | ![Dashboard Light](./docs/screenshots/dashboard-light.png) | ![Dashboard Dark](./docs/screenshots/dashboard-dark.png) |

---

## Features

**Authentication**
- Multi-step registration: role selection → email verification → profile setup
- JWT in httpOnly cookies (XSS-safe), bcryptjs password hashing
- Separate admin login with role-based middleware

**For Clients**
- Post jobs with categories, subcategories, skills, budget, and experience level
- Browse and filter incoming proposals per job
- Accept or reject proposals (email notification sent automatically)
- Contracts auto-created on accept
- Confirm job completion (dual confirmation — both parties must agree)
- Browse the talent marketplace and contact freelancers directly

**For Freelancers**
- Browse and filter open jobs (category, skills, budget, experience)
- Submit proposals with cover letter, bid, and estimated duration
- Track proposal status: pending / accepted / rejected / withdrawn / completed
- Withdraw pending proposals
- Mark active jobs as complete (triggers dual confirmation)
- Public profile with skills, experience, education

**Both Roles**
- Real-time-ish messaging (5s polling)
- Dark mode (system default + manual toggle)
- Fully responsive: mobile (375px) + tablet + desktop
- Email notifications via Resend for key events

**Admin Panel**
- Separate login and layout
- Manage users, jobs, proposals
- Full CRUD on category → subcategory → skill hierarchy
- Platform metrics overview

---

## Tech Stack

### Frontend
| | |
|---|---|
| **Framework** | Next.js 15 (App Router + Server Actions) |
| **Language** | TypeScript — strict mode |
| **Styling** | Tailwind CSS v4 |
| **Components** | shadcn/ui (Radix UI + headless) |
| **UI State** | Zustand v5 |
| **Server State** | TanStack Query v5 |
| **Forms** | React Hook Form + Zod |
| **Dark Mode** | next-themes |
| **URL State** | nuqs |
| **Toasts** | Sonner |

### Backend
| | |
|---|---|
| **Database** | PostgreSQL (Neon — serverless) |
| **ORM** | Prisma |
| **Auth** | Custom JWT (jose + bcryptjs) |
| **File Uploads** | UploadThing (cloud — no local disk) |
| **Email** | Resend |

### All Free to Use
Every package is MIT/Apache licensed. All services have free tiers that cover this project.

---

## Architecture Decisions

**Why Server Components by default?**
Pages fetch data directly from the DB — no client-side loading spinners for initial render. Client Components only where interaction is needed. This is a meaningful performance improvement over the original's SPA approach.

**Why custom JWT instead of NextAuth/Auth.js?**
Works identically across Next.js middleware, server actions, route handlers, and server components via a single `getSession()` call. No black-box session management. Good thing to understand deeply for interviews.

**Why PostgreSQL instead of MongoDB?**
The data is inherently relational — users → profiles → skills, jobs → proposals → contracts. Proper foreign keys, cascades, and joins fit this better than document storage. The dual-confirmation completion logic especially benefits from transactional integrity.

**Why Prisma?**
`Prisma.JobGetPayload<{include: ...}>` gives auto-generated TypeScript types for every query shape. No hand-written DB object types. Migrations are version-controlled. The DX is genuinely better.

**Why Zustand?**
Handles client-side UI state (sidebar, auth display object, unread count). It's 1.4kb. The auth JWT itself stays in an httpOnly cookie — Zustand only holds the non-sensitive display object (name, role, avatar) for rendering.

---

## Running Locally

### Prerequisites
- Node.js 20+
- [Neon](https://neon.tech) free account (PostgreSQL)
- [UploadThing](https://uploadthing.com) free account
- [Resend](https://resend.com) free account

```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/freelancehub.git
cd freelancehub

# 2. Install
npm install

# 3. Environment
cp .env.example .env.local
# Edit .env.local with your keys

# 4. Database
npx prisma migrate dev
npx prisma generate
npx prisma db seed   # seeds default categories

# 5. Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment Variables

```bash
DATABASE_URL=             # Neon PostgreSQL connection string
JWT_SECRET=               # Min 32 random characters
UPLOADTHING_SECRET=       # UploadThing secret key
UPLOADTHING_APP_ID=       # UploadThing app ID
RESEND_API_KEY=           # Resend API key
NEXT_PUBLIC_APP_URL=      # http://localhost:3000
ADMIN_EMAIL=              # Seeded admin account email
```

---

## Project Structure

```
├── app/                  # Next.js App Router
│   ├── (auth)/           # Login, register (no main nav)
│   ├── (main)/           # Authenticated app pages
│   └── (admin)/          # Admin panel (separate layout)
├── components/
│   ├── ui/               # shadcn/ui (don't edit)
│   ├── shared/           # Reused across 2+ features
│   └── [feature]/        # Feature-scoped components
├── lib/
│   ├── auth/             # JWT + bcryptjs utilities
│   ├── actions/          # All mutations (Server Actions)
│   ├── validations/      # Zod schemas (client + server)
│   └── constants/        # Countries, enums
├── store/                # Zustand (UI state only)
└── prisma/               # Schema + migrations + seed
```

---

## Before vs After

| | Original (MERN) | This Rebuild |
|---|---|---|
| Framework | Create React App (deprecated) | Next.js 15 App Router |
| Language | JavaScript | TypeScript (strict) |
| Styling | Bootstrap 5 | Tailwind CSS v4 + shadcn/ui |
| Database | MongoDB + Mongoose | PostgreSQL + Prisma |
| Auth | Express sessions, **plain-text passwords** | Custom JWT + bcryptjs |
| File uploads | Multer → local disk (breaks on deploy) | UploadThing CDN |
| Email | Nodemailer + SMTP config | Resend API |
| Forms | Uncontrolled HTML forms | React Hook Form + Zod |
| State | useState + props drilling | Zustand + TanStack Query |
| Navigation | `step` state (no URL changes) | Proper URL-based routing |
| Country list | Copy-pasted 5 times (200 entries each) | Single constant file |
| User prompts | `alert()`, `window.confirm()`, `window.prompt()` | Sonner toasts + shadcn Dialog |
| Dark mode | None | next-themes (light/dark/system) |
| Mobile | Not responsive | Mobile-first, responsive |
| Deployment | No deployment setup | Vercel + auto-deploy on push |

---

## Roadmap

- [ ] Stripe payments (replace placeholder payment screen)
- [ ] Real-time chat (Pusher/Ably)
- [ ] Reviews & ratings after contract completion
- [ ] Job bookmarks / saved jobs
- [ ] Notification bell (real push notifications)

---

## License

MIT

---

<div align="center">

Built by [Sanjay](https://github.com/Sanju2op) · [LinkedIn](https://linkedin.com/in/YOUR_LINKEDIN)

*Rebuild of [upwork_clone](https://github.com/Sanju2op/upwork_clone) — same concept, modern stack.*

</div>
