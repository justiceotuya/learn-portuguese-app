# Learn Portuguese

A European Portuguese learning web app built with Next.js 14, TypeScript, Prisma, PostgreSQL, and Gemini AI.

## Features

- **Learn mode** – Chapter-based lessons with vocabulary and exercises
- **Game mode** – Pronunciation practice with Gemini TTS
- **Quiz & drag-and-drop** – Exercises parsed from PDF textbooks
- **Words of the day** – Daily vocabulary with audio
- **Admin** – Upload PDFs to create lessons (Português a Valer 1 supported)

## Prerequisites

- Node.js 18+
- PostgreSQL
- [Upstash Redis](https://upstash.com) (optional, for caching)

## Setup

1. Clone and install:

   ```bash
   cd learn-portuguese-app
   npm install
   ```

2. Copy environment variables:

   ```bash
   cp .env.example .env
   ```

3. Configure required env vars in `.env`:

   - `DATABASE_URL` – PostgreSQL connection string (required)
   - `GEMINI_API_KEY` – For PDF parsing and speech (required for full features)

4. Optional env vars:

   - `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` – Redis cache (faster reads)
   - `ADMIN_API_KEY` – Protect admin upload/seed; users verify via `/api/auth/admin-verify`
   - `SEED_PDF_PATH` – Path to seed PDF (default: `../portugues_a_valer_1_livro_do_aluno.pdf`)
   - `GEMINI_TTS_MODEL` – TTS model (default: gemini-2.5-flash-preview-tts)
   - `NEXT_PUBLIC_POSTHOG_KEY` – PostHog analytics

5. Apply database schema:

   ```bash
   npm run db:migrate
   # or for quick dev: npm run db:push
   ```

6. Run the app:

   ```bash
   npm run dev
   ```

7. Load sample data (Admin page or):

   ```bash
   curl -X POST http://localhost:3000/api/seed
   ```

   If `ADMIN_API_KEY` is set, include credentials (cookie after `/api/auth/admin-verify` or `Authorization: Bearer <key>`).

## Project structure

- `src/app/` – Next.js App Router pages and API routes
- `src/components/` – UI components
- `src/lib/` – Utilities (db, cache, PDF parsing, etc.)
- `src/services/` – Business logic
- `prisma/` – Database schema and migrations

## Scripts

- `npm run dev` – Start dev server
- `npm run build` – Production build
- `npm run start` – Start production server
- `npm run db:generate` – Generate Prisma client
- `npm run db:push` – Push schema (dev)
- `npm run db:migrate` – Run migrations
- `npm run db:studio` – Open Prisma Studio

## Deployment (Vercel)

1. Connect repo to Vercel
2. Set env vars (DATABASE_URL, GEMINI_API_KEY, etc.)
3. Use a hosted Postgres (e.g. Vercel Postgres, Neon) and Redis (Upstash)
4. Run migrations: `npx prisma migrate deploy`
