# First_Project

Personal portfolio built with **Next.js (App Router)**, **Tailwind CSS**, **Supabase**, and **Vercel**.

## Architecture

- **Frontend / Hosting:** Next.js deployed on Vercel (auto-deploys on every push to `main` on GitHub)
- **Backend / Database:** Supabase PostgreSQL (`eu-central-1`) with Row Level Security (RLS)
- **Schema Migrations:** Managed via Supabase CLI in `supabase/migrations/`

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and fill in your Supabase URL and publishable key (already configured locally).

## Deploying Updates

Just commit and push to GitHub:

```bash
git add .
git commit -m "Update portfolio"
git push
```

Vercel automatically builds and deploys every push to `main`.
