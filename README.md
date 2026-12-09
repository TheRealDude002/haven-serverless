# Haven (serverless)

Haven rewritten as a single Next.js app that deploys to **Vercel** with no
long-running server. The API runs as Vercel Functions (`src/app/api/**`) and
data lives in hosted **PostgreSQL** via Prisma.

What changed from the original two-part app (Next.js frontend + Express/MongoDB backend + SQLite dev DB):

| Before | Now |
| --- | --- |
| Express server (`backend/`) | Next.js route handlers (same origin, no CORS) |
| MongoDB sessions for admin | Stateless HMAC-signed httpOnly cookie (`src/lib/auth.ts`) |
| SQLite file (`custom.db`) | PostgreSQL (Neon / Vercel Postgres / Supabase) |
| Admin CRUD only in Express | `POST/PUT/DELETE /api/properties` in Next, cookie-protected |
| `z-ai-web-dev-sdk` fallback | Removed; Gemini → rule-based fallback |

## Deploy to Vercel

1. Create a Postgres database (Vercel Storage → Neon is the easiest).
2. Import this repo in Vercel and set the environment variables from `.env.example`
   (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `ADMIN_TOKEN`, optionally `GEMINI_API_KEY`).
3. Create the tables and seed the data once, from your machine, with the same env vars:

   ```bash
   npm install
   cp .env.example .env   # fill in values
   npm run db:setup       # prisma db push && seed
   ```

   > `db:seed` **wipes and re-seeds** all content tables (including enquiries). Run it once.
4. Deploy. `npm run build` runs `prisma generate && next build`.

## Local development

```bash
npm install
cp .env.example .env
npm run db:setup
npm run dev
```

Admin dashboard: `/admin` (password = `ADMIN_TOKEN`).

## Notes

- AI rate limiting is stored in Postgres (`AiUsage`), so it works across function instances.
- The currency-rates route keeps a best-effort in-memory cache and relies on Next's fetch revalidation.
