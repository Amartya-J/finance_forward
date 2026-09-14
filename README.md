# Finance Forward

Finance Forward is a privacy-first personal finance workspace: an Expo mobile client for members, a Next.js admin console, and a shared TypeScript package backed by Supabase.

## Repository layout

- `apps/mobile` — Expo + React Native TypeScript app with authentication and tab navigation placeholders.
- `apps/admin` — Next.js App Router admin shell (`/admin`) and public privacy page (`/privacy`).
- `packages/shared` — shared domain types and display constants.
- `supabase` — database migration, RLS policies, storage setup, and local seed data.

## Getting started

1. Install Node 20+ and npm 10+.
2. Copy `.env.example` to `.env.local` (and to `apps/mobile/.env` if running Expo), then add your Supabase project values.
3. Install dependencies from the repository root:

   ```sh
   npm install
   ```

4. Start an app:

   ```sh
   npm run dev --workspace apps/mobile
   npm run dev --workspace apps/admin
   ```

To run the local database, install the [Supabase CLI](https://supabase.com/docs/guides/cli), run `supabase start`, then `supabase db reset`. The migration creates the schema, policies, and private receipt storage bucket; `supabase/seed.sql` adds safe demo data.

## Checks

- `npm run typecheck` checks every workspace that exposes a typecheck script.
- `npm run lint` and `npm run build` run the corresponding workspace checks.

This repository contains no credentials. Keep production keys in your deployment secret manager.
