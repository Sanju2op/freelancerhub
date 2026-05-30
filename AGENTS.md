# Repository Guidelines

## Project Structure & Module Organization

This is a Next.js App Router rebuild of FreelanceHub. Source lives in `app/`, with shared code in `lib/`, `hooks/`, `store/`, `types/`, and `components/`. Static assets belong in `public/`. Read `docs/ARCHITECTURE.md`, `docs/CONVENTIONS.md`, and `docs/TASKS.md` before features. `docs/v0/` is reference-only. Project-local skills are in `.agents/skills/` and `skills-lock.json`.

Follow the documented structure: shared UI in `components/shared/`, generated shadcn in `components/ui/`, feature components in `components/<feature>/`, actions in `lib/actions/`, validations in `lib/validations/`, and Prisma files in `prisma/`.

## Build, Test, and Development Commands

Use npm from the repository root.

```bash
npm run dev      # Start local Next.js dev server
npm run build    # Create a production build
npm run start    # Serve the production build
npm run lint     # Run ESLint
npm run db:generate  # Generate Prisma Client after schema changes
npm run db:migrate   # Run migrations when DATABASE_URL is configured
npm run db:seed      # Seed categories/admin when DATABASE_URL is configured
```

Use `SKIP_ENV_VALIDATION=true npm run build` for CI-style checks before real service keys exist. When dependencies are added, commit both `package.json` and `package-lock.json`.

## Coding Style & Naming Conventions

Use TypeScript, strict typing, and React Server Components by default. Add `"use client"` only for hooks, event handlers, browser APIs, or client state. Avoid `any`, unchecked casts, `@ts-ignore`, and unexplained non-null assertions.

Use PascalCase for components (`JobCard.tsx`), camelCase for functions, and kebab-case for route folders only when routing requires it. Prefer semantic Tailwind classes (`bg-background`, `text-foreground`). Do not hand-edit generated shadcn files unless a bug requires it.

## Testing Guidelines

No test framework is configured yet. Until one is added, run `npm run lint`, `SKIP_ENV_VALIDATION=true npm run build`, and `DATABASE_URL='postgresql://user:pass@localhost:5432/freelancerhub' npx prisma validate` before a pull request. Name future tests like `job-actions.test.ts` or `JobCard.test.tsx`.

## Commit & Pull Request Guidelines

There is no existing commit history. Use conventional, scoped messages such as `feat(auth): add login action`, `fix(jobs): handle missing job`, or `docs: update setup guide`.

Pull requests should include a concise description, screenshots for UI changes, linked issues when applicable, and verification notes. Mention skipped checks with a reason.

## Security & Configuration

Never commit `.env.local` or secrets. Keep public examples in `.env.example`. JWTs must stay in httpOnly cookies, passwords must be hashed with bcryptjs, and file uploads should use UploadThing rather than local disk.
