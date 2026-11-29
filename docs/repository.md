# Repository conventions

The root is the npm workspace boundary. Install dependencies once with `npm ci` here; do not create separate lockfiles inside apps.

## Participant app

`apps/mobile/App.tsx` composes navigation and screens. Feature-specific code lives together under `src/features/`:

| Folder        | Contents                                                              |
| ------------- | --------------------------------------------------------------------- |
| `auth`        | Sign-in presentation.                                                 |
| `business`    | Lemonade simulation engine, catalog, street scene, and game controls. |
| `community`   | Fictional forum examples.                                             |
| `learning`    | Lesson path/player, library, books, XP, streaks, and layout helpers.  |
| `money`       | Budget workspace and money overview.                                  |
| `practice`    | Practice hub, investing experience, and local practice storage.       |
| `preferences` | Appearance and language controls.                                     |
| `resources`   | Native/web resource maps.                                             |

`src/components/` contains reusable controls, top navigation, and native/web icon adapters. `src/core/` owns appearance, domain types, services, and application state. Keep `.web.ts` variants beside their native counterpart so Metro resolves the correct platform implementation.

Move business rules into plain TypeScript modules when they warrant independent tests. Keep simulation reducers pure: no timers, storage writes, or random wall-clock dependencies. UI components own timers and dispatch state updates; the practice screen owns persistence.

## Website, backend, and admin

The public website is in `apps/mobile/landing/`. `npm run build:web` exports Expo, puts its app entry at `/demo/`, and overlays the public pages at `/` and `/about/`. Do not hand-edit `apps/mobile/dist/`.

The separate admin app remains in `apps/admin/`. Shared financial calculations belong in `packages/shared/`; Supabase schema changes belong in timestamped migrations. Never modify an existing deployed migration to introduce new behavior.

## Files and checks

Keep architecture, setup, and release notes in `docs/`. The root `PRODUCT.md` and `DESIGN.md` remain the product and interface briefs. Runtime assets belong in the app that uses them; common brand sources belong in `brand/`. Local exports, scratch experiments, and Python caches are ignored. Existing tracked reference exports remain tracked. Do not add local environment files, dependency directories, or generated bundles.

Use explicit file staging when committing: this checkout can also contain local book drafts and design work unrelated to app changes.

Run `npm test` and `npm run typecheck` for source changes. For participant UI changes, run `npm run build:web` and inspect phone and desktop layouts. Business Lab has a focused browser check (`npm run test:business`) against the built local preview. Regenerate the web icon subset with `python3 apps/mobile/scripts/subset-icons.py` when adding new icons; its scan includes nested feature directories.
