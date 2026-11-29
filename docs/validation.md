# Validation and launch status

Verified locally on September 17, 2026.

## Business Lab and source organization — November 28, 2026

Reorganized participant source into feature folders, shared components, and core services; updated imports, test references, and recursive icon discovery. Replaced the instant lemonade calculation with a persistent 60-second game: customer arrivals and patience, serving, pitcher refills, changing weather, upgrades, and a closing ledger.

Passed: both-workspace TypeScript checking, 28 unit tests including nine business simulation tests, the complete PGlite database harness, and the combined public-site/participant web export. The simulation tests cover cost and revenue accounting, stock limits, neglected queues, weather and pricing effects, paused save restoration, older saves, invalid data, and single settlement.

`npm run test:business` provides a focused browser workflow for desktop/phone layouts, serving, persistence, daily reports, Spanish, and changing weather. It could not run in this session: the execution sandbox rejected local HTTP server binding and Chrome exited during launch. No new screenshot or native-device validation is claimed for this change. Historical browser results below refer to earlier versions.

## iOS preparation — September 21, 2026

Expo Doctor passed all 18 checks. TypeScript and 10 unit tests passed, as did the database security suite. The fifth migration adds private blocking lists and pre-publication review for member posts/edits; it was deployed and verified against the live database. Browser checks verified the password-recovery code flow using a disposable generated token, participant writes, admin role revocation, and existing demo workflows. This does not verify email delivery: custom SMTP is still missing and Supabase refused the recovery template without it.

An isolated Expo iOS prebuild succeeded. The iOS icon is 1024×1024 without an alpha channel; tracking is disabled in the app privacy manifest, and the unused Face ID permission is removed. This is native project generation, not a compiled, signed, or device-tested archive. Production configuration and `npm run ios:release-check` intentionally fail until the remaining settings and [release evidence](app-store/readiness.json) are supplied. No App Store submission has been made.

## Passed

- TypeScript checking for both application workspaces.
- Eight unit tests covering payment-budget rollover in the debt estimator, non-amortizing debt, invalid inputs, CMS field allowlists, quiz structure, and upload limits.
- Real Postgres behavior through PGlite: migrations and seed, identity and role protection, cross-user isolation, free RSVP and cancellation, lesson validation and grading, training certification, badges, analytics, community reports, storage permissions, and account-data cascades.
- Next.js production build, including the public privacy page and protected admin API.
- Expo JavaScript and asset exports for web, iOS, and Android.
- Browser workflows: demo startup, saved budget persistence, savings creation, free registration and cancellation, multi-question quiz completion, community posting, Spanish persistence, ambassador training without a quiz, administrative workshop creation/deletion, search, lesson/quiz authoring, moderation, and unauthenticated API rejection.
- Phone layout checks for horizontal overflow and desktop/phone screenshot inspection. No page runtime errors in the completed browser suite.

## Requires external setup and verification

On September 18, 2026, the live Supabase project was provisioned, all four migrations applied, and both Edge Functions deployed. Live integration tests passed for password sign-in, profile/role protection, private data isolation, free RSVP, grading, Storage ownership, and authenticated account deletion with cleanup. Browser checks also passed for participant login and persisted database writes, administrator login, and immediate API denial after role revocation. All disposable accounts and content were removed. See [live backend status](live-backend.md). Neither native app has been submitted to a store.

- Configure custom SMTP for public signup emails, optional Google OAuth, and production URLs.
- Verify delivery to real email inboxes and opt-in native push delivery.
- Build signed native apps with Expo/EAS. JavaScript exports are not signed installable applications and do not replace physical-device testing of maps, keychain storage, notifications, and accessibility.
- Replace demonstration media, workshop venues and resource listings with approved content.
- Finalize the privacy policy, support contact, branding, and store disclosures; test on TestFlight and Android internal distribution before publication.

All features and workshop registrations are free. There is no checkout or payment-service setup.
