# TripMate

Find travel buddies, plan trips together and keep every memory in one place.

- **Explore & join trips:** filter public trips by destination, month, budget, group type and travel style, then send a request to join.
- **Host trips:** public (find buddies) or private (solo planning), with exact or flexible dates.
- **Plan together:** transport, stays, day-by-day activities, expenses with budget progress, and a shared checklist.
- **Contacts stay private:** Instagram and WhatsApp are only shown to people on an accepted trip together.
- **Journal:** dated memories and photos per trip, plus "On This Day" a year later.
- **Safety & privacy:** block and report, admin review queue, email verification, data export, account deletion, privacy and terms pages.

## Structure

```
apps/web         Next.js 16 (web app; Server Actions + Route Handlers)
  src/server     service layer: all business rules and permission checks
  scripts/       seed (sample data) and e2e test
apps/mobile      Expo SDK 58 / React Native (not started yet)
packages/shared  Zod schemas, enums and labels shared by web and mobile
packages/db      Drizzle ORM schema, migrations and Neon client
project-template Stitch design export (screens + DESIGN.md)
```

## Local setup

Requires Node.js 22.13+ and a free [Neon](https://neon.tech) Postgres database (EU region recommended).

```bash
npm install
cp .env.example .env   # fill DATABASE_URL and BETTER_AUTH_SECRET (npx @better-auth/cli secret)
npm run db:migrate     # create the tables
npm run db:seed        # optional: 12 sample travellers and 15 trips
npm run dev:web        # http://localhost:3000
```

After seeding, log in as **demo@example.com / tripmate123** — that account hosts, has joined, has pending
and declined requests, and has past trips with memories (one of them exactly a year ago). Every other sample
account (`sophie@`, `lucas@`, `elena@`, … `@example.com`) uses the same password. Re-running the seed resets them.

Optional services, each switched on by its environment variables (see `.env.example`):

| Feature | Variables | Without them |
| --- | --- | --- |
| Emails (verification, password reset, application notifications) | `RESEND_API_KEY`, `EMAIL_FROM` | Emails are printed to the server console and email confirmation is not required |
| Photos (avatars, journal) | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET` | Upload buttons are hidden |
| Google sign-in | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | The Google button is hidden |
| Report moderation | `ADMIN_EMAILS` (comma-separated) | Nobody can open `/admin/reports` |

## Database changes

Edit the schema in `packages/db/src/schema`, then:

```bash
npm run db:generate   # writes a SQL migration to packages/db/migrations (commit it)
npm run db:migrate    # applies pending migrations to DATABASE_URL
```

## Tests

The end-to-end test drives the real flows (sign-up, trips, planner, applications, blocking, reports,
password reset, journal, export, account deletion) against a production build:

```bash
npm run build:web
cd apps/web && BETTER_AUTH_URL=http://localhost:3001 ADMIN_EMAILS=e2e-admin@example.com npx next start -p 3001
# in another terminal, from the repo root:
npm run test:e2e
```

It creates `e2e-*@example.com` users and deletes them afterwards. Also run `npm run typecheck`.

## Deploying (Vercel + Neon)

1. Push the repo to GitHub and import it in Vercel. Set **Root Directory** to `apps/web` (Vercel detects Next.js and the npm workspace).
2. Add the environment variables from `.env.example`. Set `BETTER_AUTH_URL` to the production URL, e.g. `https://tripmate.vercel.app`.
3. Run `npm run db:migrate` against the production database before (or right after) the first deploy, and after every schema change.
4. **Resend:** verify your domain in Resend and set `EMAIL_FROM` to an address on it. `onboarding@resend.dev` can only send to your own Resend account email.
5. **Cloudflare R2:** create a bucket (keep it private) and an R2 API token with *Object Read & Write* for that bucket. No CORS setup is needed — uploads go through the app.
6. **Google sign-in:** create an OAuth client in Google Cloud Console with redirect URI `<BETTER_AUTH_URL>/api/auth/callback/google`.

Note: Vercel's free Hobby plan is for non-commercial projects.

## Conventions

- Business logic lives in `apps/web/src/server` and is called from Server Actions (web) and Route Handlers
  under `/api` (mobile later). Services take the authenticated user id and check permissions themselves.
- Enums and validation schemas come from `@tripmate/shared`; `packages/db` builds pg enums from them.
- Web styling uses the design tokens in `apps/web/src/app/globals.css`, named after the Stitch template.
  Note: `text-secondary` is muted text. Custom font sizes are registered in `src/lib/utils.ts` so `cn()` merges them correctly.
- Mobile: install native packages with `npx expo install <pkg>`.
