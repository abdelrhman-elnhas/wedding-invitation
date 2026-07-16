# Sarah & Samuel — Wedding Invitation

A Next.js (App Router, TypeScript) wedding invitation site, modeled on the
sections of [theknot.framer.website](https://theknot.framer.website/) — hero,
venue, details, schedule, FAQ — plus three extra features, built to run
entirely on **Vercel's free tier**:

1. **Guestbook** — guests leave a name + message with no account. Stored in
   Postgres, visible only to the admin.
2. **Photo sharing** — guests upload photos with just a name, no account.
   Files are validated and stored in Vercel Blob; only the admin can view them.
3. **Abuse protection** — every public endpoint is rate-limited per IP
   (via Upstash Redis, so the limit holds even across many serverless
   instances), validated with zod, checked against a honeypot field, and only
   ever talks to the database through parameterized queries (no string-built
   SQL, so no injection surface).

## Why these specific services

Vercel's serverless functions don't keep a local disk or in-memory state
between requests, so a "normal server" app (SQLite file + local uploads +
in-memory rate limiter) would silently lose data there. This version swaps
each of those for a service built for that environment — all with generous
free tiers, all provisioned from Vercel's own dashboard with no separate
signup:

| Was (VPS-style) | Now (Vercel-style) | Why |
|---|---|---|
| SQLite file on disk | **Postgres via Neon** | Persists independently of the function; Neon's HTTP driver needs no connection pool |
| Local `public/uploads/` | **Vercel Blob** | Files need to live outside the function's ephemeral filesystem |
| In-memory rate limiter | **Upstash Redis** | Shared state so limits apply across every serverless instance, not just one |

## Deploying to Vercel (no local commands required)

1. **Push this project to a GitHub repo.** (You can do this entirely through
   github.com's "upload files" UI if you'd rather not use git locally.)
2. **Import the repo in Vercel** (vercel.com → Add New → Project → import
   from GitHub). Don't deploy yet — set up storage first so the env vars are
   ready.
3. **Add the three storage integrations** from your Vercel project's
   **Storage** tab:
   - **Postgres → Neon** — creates a database and injects `DATABASE_URL`
     automatically.
   - **Blob** — creates a Blob store and injects `BLOB_READ_WRITE_TOKEN`
     automatically.
   - **Marketplace Database Providers → Upstash** — creates a Redis database
     and injects `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`
     automatically.

   All three are connected to your project with zero copy-pasting — Vercel
   wires the environment variables in for you.
4. **Add the remaining env vars manually** in Project Settings → Environment
   Variables (see the table below) — these three are yours to set, not
   auto-provisioned.
5. **Deploy.** Click Deploy. The database tables are created automatically on
   first request (see "How the database gets set up" below) — there's no
   migration command to run.

That's it — no terminal, no server to manage, and it's free at this scale on
Vercel's Hobby plan + Neon/Upstash/Blob's free tiers.

## Environment variables

Auto-injected when you add the Storage integrations (step 3 above):

| Variable | Source |
|---|---|
| `DATABASE_URL` | Neon (via Vercel Storage tab) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob (via Vercel Storage tab) |
| `UPSTASH_REDIS_REST_URL` | Upstash (via Vercel Storage tab) |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash (via Vercel Storage tab) |

You set these yourself (Project Settings → Environment Variables):

| Variable | Purpose |
|---|---|
| `JWT_SECRET` | Signs the admin session cookie. Use a long random string. |
| `IP_HASH_SECRET` | Hashes guest IP addresses before storing them — raw IPs are never persisted. |
| `ADMIN_USERNAME` | Admin login username. |
| `ADMIN_PASSWORD_HASH` | bcrypt hash of the admin password — generate with the script below. |

### Generating `ADMIN_PASSWORD_HASH`

```bash
node scripts/hash-password.mjs "YourOwnPassword123!"
```

Paste the printed line directly into Vercel's env var value field.

> **Why it looks like `\$2b\$12\$...`:** Next.js (and Vercel's env var system)
> expands `$SOMETHING` inside a value as a variable reference. A bcrypt hash
> is full of `$` characters, so every one has to be escaped as `\$` or the
> password silently stops matching. The script already outputs it correctly
> escaped — don't retype it by hand.

## Running locally

```bash
npm install
cp .env.example .env
```

Fill in `.env` with real values:
- `DATABASE_URL` — create a free database at [neon.tech](https://neon.tech) and copy its connection string (or run `vercel env pull .env.local` if you've already linked the project with the Vercel CLI)
- `BLOB_READ_WRITE_TOKEN` — from your Blob store's dashboard
- `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` — from your Upstash database's REST API section
- `JWT_SECRET`, `IP_HASH_SECRET`, `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` — as above

```bash
npm run dev
```

## Editing the wedding content

Everything guest-facing — couple names, date, venue, schedule, FAQ, contact —
lives in one file: `src/lib/weddingConfig.ts`. Change it and the whole site
updates.

## How the database gets set up

There's no migration command. `src/lib/db.ts` runs `CREATE TABLE IF NOT
EXISTS` once per serverless cold start (cached for the life of that instance),
so the very first request after deploying creates the schema automatically,
and every request after that is a plain query.

## How the anti-abuse layer works

- **Rate limiting** (`src/lib/rateLimit.ts`): Upstash Redis-backed sliding
  window, shared correctly across every serverless instance.
  - Guestbook notes: 5 submissions / 10 minutes per IP
  - Photo uploads: 3 submissions / 15 minutes per IP
  - Admin login attempts: 5 / 15 minutes per IP (brute-force protection)
- **Validation** (`src/lib/validation.ts`): zod schemas cap name/message
  length, and photo uploads are capped at 5 files / 8MB each, checked against
  an explicit image-MIME allowlist.
- **Honeypot field**: both public forms include a hidden `website` field. Real
  visitors never fill it in; if it's non-empty, the request is silently
  accepted without being stored, so bots get no feedback signal.
- **No SQL injection surface**: every query in `src/lib/db.ts` uses the Neon
  driver's tagged-template parameters — user input is never concatenated into
  a SQL string.
- **No path traversal**: uploaded files are never saved under their original
  filename. A random UUID + a hardcoded extension (derived from the verified
  MIME type) is generated server-side, and Blob adds its own random suffix on
  top.
- **Admin auth**: a single admin account (from env vars, bcrypt-hashed
  password) issues a signed, httpOnly, `SameSite=Lax` JWT cookie. `src/proxy.ts`
  (Next.js 16's replacement for `middleware.ts`) blocks `/admin/dashboard` and
  every `/api/admin/*` route unless that cookie is valid.

## Project structure

```
src/
  app/
    page.tsx                     Home page (assembles all sections)
    layout.tsx                   Root layout, fonts, metadata
    globals.css                  Design tokens (Tailwind v4 @theme)
    admin/login/page.tsx         Admin login screen
    admin/dashboard/page.tsx     Admin view of notes + photos
    api/notes/route.ts           POST — public guestbook submission
    api/photos/route.ts          POST — public photo upload (-> Vercel Blob)
    api/admin/login/route.ts     POST — admin login
    api/admin/logout/route.ts    POST — admin logout
    api/admin/notes/route.ts     GET  — list notes (protected)
    api/admin/notes/[id]/route.ts   DELETE — remove a note (protected)
    api/admin/photos/route.ts    GET  — list photos (protected)
    api/admin/photos/[id]/route.ts  DELETE — remove a photo + its Blob (protected)
  components/                    Hero, Venue, Details, Schedule, FAQ,
                                  Guestbook, PhotoUpload, NavBar, Footer,
                                  KnotDivider, Reveal, Countdown
  lib/
    db.ts                        Postgres (Neon) schema + data-access functions
    rateLimit.ts                 Upstash Redis-backed rate limiter
    security.ts                  IP hashing, safe filename generation
    session.ts                   Admin JWT cookie helpers
    validation.ts                zod schemas
    weddingConfig.ts              All editable wedding content
  proxy.ts                       Route protection for /admin/*
scripts/
  hash-password.mjs              Generates ADMIN_PASSWORD_HASH
```

## If you'd rather host on a plain VPS instead

This version is optimized for Vercel specifically. If you'd prefer a regular
server (a VPS, Docker, etc.) where you don't need three external services,
the previous SQLite + local-disk version is simpler for that setup — ask and
I can hand you that version instead.
