# DEPLOYMENT.md
> How to deploy the Freelance Marketplace to production.
> Everything here is free unless explicitly noted.
> Follow this order — don't skip steps.

---

## 1. Prerequisites

Before deploying, make sure:
- [ ] All Phase 0–11 tasks in TASKS.md are complete
- [ ] `npm run build` succeeds locally with zero errors
- [ ] All env vars are documented in `.env.example`
- [ ] `.env.local` is in `.gitignore` (never commit it)
- [ ] Prisma migrations are committed (`prisma/migrations/` folder in git)

---

## 2. Services Setup (One-time)

### 2a. Neon (PostgreSQL)
1. Go to [neon.tech](https://neon.tech) → Sign up free
2. Create a new project → give it your app name
3. Copy the **connection string** (looks like `postgresql://user:pass@host/db?sslmode=require`)
4. In Neon dashboard: create two branches — `main` (production) and `dev` (local dev)
5. Use `dev` branch connection string in `.env.local`
6. Use `main` branch connection string in Vercel env vars

**Why two branches?** You can run `prisma migrate dev` on the dev branch without affecting prod data.

### 2b. UploadThing
1. Go to [uploadthing.com](https://uploadthing.com) → Sign up free
2. Create a new app
3. Copy `UPLOADTHING_SECRET` and `UPLOADTHING_APP_ID`
4. Free tier: 2 GB storage — sufficient for portfolio/early-stage

### 2c. Resend
1. Go to [resend.com](https://resend.com) → Sign up free
2. For dev: you can send to your own email without domain verification
3. For prod: verify your domain (DNS record) to send from `noreply@yourdomain.com`
4. If you don't have a domain, Resend's free tier allows `onboarding@resend.dev` as sender
5. Copy your API key

### 2d. GitHub Repository
1. Create a new public repo on GitHub (public = shows on your profile)
2. Name it something meaningful (not `upwork_clone` — use your app's real name)
3. Push your code:
   ```bash
   git init
   git add .
   git commit -m "feat: initial commit — Next.js + PostgreSQL rebuild"
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

---

## 3. Vercel Deployment

### 3a. Connect to Vercel
1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub (free)
2. Click "Add New Project"
3. Import your GitHub repository
4. Framework: Next.js (auto-detected)
5. **Don't deploy yet** — set env vars first

### 3b. Set Environment Variables in Vercel
In Vercel dashboard → Project → Settings → Environment Variables:

| Variable | Value | Environments |
|---|---|---|
| `DATABASE_URL` | Neon **main** branch connection string | Production, Preview |
| `JWT_SECRET` | Random 32+ char string (use `openssl rand -base64 32`) | All |
| `UPLOADTHING_SECRET` | From UploadThing dashboard | All |
| `UPLOADTHING_APP_ID` | From UploadThing dashboard | All |
| `RESEND_API_KEY` | From Resend dashboard | All |
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app` | Production |
| `ADMIN_EMAIL` | Your email — creates seeded admin account | All |

Generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
# or
openssl rand -base64 32
```

### 3c. Configure Build Command
In Vercel → Project → Settings → Build & Development Settings:

**Build Command:**
```bash
prisma generate && prisma migrate deploy && prisma db seed && next build
```

This generates the Prisma client, runs DB migrations, seeds default categories + admin
user, then builds Next.js. The seed script uses `upsert` so it's safe to run on every
deploy — it won't create duplicates.

### 3d. Deploy
Click "Deploy" in Vercel. First deploy takes ~3 minutes.

---

## 4. Post-Deployment Checklist

- [ ] Visit your live URL — does it load?
- [ ] Register a new account — does it work?
- [ ] Check email verification arrives (check spam)
- [ ] Log in to `/admin/login` with `ADMIN_EMAIL` — categories should be seeded
- [ ] Post a test job as CLIENT
- [ ] Submit a proposal as FREELANCER
- [ ] Accept proposal — does contract get created?
- [ ] Upload a profile photo — does it save?
- [ ] Check mobile layout at 375px width
- [ ] Check dark mode toggle works
- [ ] Check Neon dashboard — are records appearing in DB?
- [ ] Check UploadThing dashboard — are files being stored?

---

## 5. Custom Domain (Optional — Free with Vercel)

If you have a domain (e.g. from Hostinger ~₹200/year or Namecheap):

1. Vercel → Project → Settings → Domains
2. Add your domain
3. Vercel gives you DNS records to add at your registrar
4. SSL certificate is automatic (Let's Encrypt)

If you don't have a domain, `your-app.vercel.app` works fine for portfolio.

---

## 6. Keeping It Updated

After making changes locally:
```bash
# Test production build locally first
npm run build
npm start

# If all good, push to GitHub
git add .
git commit -m "feat(scope): description"
git push origin main
# Vercel auto-deploys on push to main
```

**Branch strategy for features:**
```bash
git checkout -b feat/job-filters
# work...
git push origin feat/job-filters
# Create PR → Vercel creates a Preview deployment automatically
# Merge PR → Vercel deploys to production
```

---

## 7. Database Management

### Viewing production data
```bash
# Connect to production DB via Neon dashboard (browser SQL editor)
# Or use Prisma Studio locally pointed at prod (careful!)
DATABASE_URL="your-prod-url" npx prisma studio
```

### Running migrations on production
Handled automatically by the build command: `prisma migrate deploy`.

### Resetting dev database (when schema changes break things)
```bash
# ONLY on dev branch — never on production
npx prisma migrate reset
```

---

## 8. Monitoring (Free Options)

| Tool | What it monitors | Setup |
|---|---|---|
| Vercel Analytics | Page views, Core Web Vitals | Enable in Vercel dashboard — 1 click |
| Vercel Logs | Runtime errors, function logs | Built-in in Vercel dashboard |
| Neon Metrics | DB query performance | Built-in in Neon dashboard |

For error tracking, consider [Sentry](https://sentry.io) — free tier (5k errors/month):
```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

---

## 9. Cost Summary

| Service | Free Tier | When You'd Pay |
|---|---|---|
| Vercel | 100 GB bandwidth, unlimited deploys | >100 GB/month traffic |
| Neon | 0.5 GB storage | >0.5 GB stored data |
| UploadThing | 2 GB storage | >2 GB uploaded files |
| Resend | 3,000 emails/month | >3,000 emails/month |
| GitHub | Unlimited public repos | Private repos (not needed) |
| **Total** | **₹0/month** | Scale when you have real users |
