# TripMate

Find travel buddies, plan trips together and keep every memory in one place.

## Structure

```
apps/web         Next.js 16 (web app + API via Route Handlers)
apps/mobile      Expo SDK 58 / React Native (Android)
packages/shared  Zod schemas, enums, types shared by web and mobile
packages/db      Drizzle ORM schema + Neon client
project-template Stitch design export (screens + DESIGN.md)
```

## Requirements

- Node.js 22.13+ (React Native 0.88 / Expo SDK 58 requirement)
- A Neon PostgreSQL database

## Setup

```bash
npm install
cp .env.example .env   # fill DATABASE_URL and BETTER_AUTH_SECRET
npm run db:push        # create tables in Neon (dev); use db:generate + db:migrate for migrations
npm run dev:web        # http://localhost:3000
npm run dev:mobile     # Expo dev server (Android)
```

## Conventions

- Business logic lives in a service layer callable from both Server Actions (web)
  and Route Handlers under `/api` (mobile). Do not put logic only in Server Actions.
- Enums and validation schemas come from `@tripmate/shared`; `packages/db` builds pg enums from them.
- Web styling uses the design tokens in `apps/web/src/app/globals.css`, named after the
  Stitch template so its markup can be ported directly. Note: `text-secondary` is muted text.
- Mobile: install native packages with `npx expo install <pkg>`.
