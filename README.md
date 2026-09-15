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

### Open the mobile app in Xcode

The mobile app uses Expo's managed workflow. The native `ios/` project is generated
locally from `app.json` so generated build files and machine-specific signing
settings are not committed to the repository.

1. Install Node 20+, npm 10+, Xcode, and CocoaPods.
2. Install dependencies from the repository root with `npm install`.
3. Generate the native iOS project:

   ```sh
   npm run ios:prebuild --workspace apps/mobile
   ```

4. Open the generated workspace in Xcode:

   ```sh
   open apps/mobile/ios/FinanceForward.xcworkspace
   ```

5. Select an iPhone Simulator or a signed development team, then press Run.

For a normal Expo development session, use `npm run ios --workspace apps/mobile`.
The generated `apps/mobile/ios` directory is intentionally ignored; rerun
prebuild after changing native configuration in `app.json`.

To run the local database, install the [Supabase CLI](https://supabase.com/docs/guides/cli), run `supabase start`, then `supabase db reset`. The migration creates the schema, policies, and private receipt storage bucket; `supabase/seed.sql` adds safe demo data.

## Checks

- `npm run typecheck` checks every workspace that exposes a typecheck script.
- `npm run lint` and `npm run build` run the corresponding workspace checks.

This repository contains no credentials. Keep production keys in your deployment secret manager.
