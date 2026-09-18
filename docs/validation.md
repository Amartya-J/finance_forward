# Validation and launch status

Verified locally on September 17, 2026.

## Passed

- TypeScript checking for both application workspaces.
- Eight unit tests covering payment-budget rollover in the debt estimator, non-amortizing debt, invalid inputs, CMS field allowlists, quiz structure, and upload limits.
- Real Postgres behavior through PGlite: migrations and seed, identity and role protection, cross-user isolation, free RSVP and cancellation, lesson validation and grading, training certification, badges, analytics, community reports, storage permissions, and account-data cascades.
- Next.js production build, including the public privacy page and protected admin API.
- Expo JavaScript and asset exports for web, iOS, and Android.
- Browser workflows: demo startup, saved budget persistence, savings creation, free registration and cancellation, multi-question quiz completion, community posting, Spanish persistence, ambassador training without a quiz, administrative workshop creation/deletion, search, lesson/quiz authoring, moderation, and unauthenticated API rejection.
- Phone layout checks for horizontal overflow and desktop/phone screenshot inspection. No page runtime errors in the completed browser suite.

## Requires external setup and verification

The app is ready to run locally as a demo. It has not been deployed to a production Supabase project or submitted to either app store.

- Provision Supabase, configure auth/OAuth and redirects, apply migrations, set server credentials, and deploy the Edge Functions.
- Exercise the full live stack with real test accounts, including access denial after role revocation, signup email, Google login, account deletion, storage uploads, and opt-in push delivery.
- Build signed native apps with Expo/EAS. JavaScript exports are not signed installable applications and do not replace physical-device testing of maps, keychain storage, notifications, and accessibility.
- Replace demonstration media, workshop venues and resource listings with approved content.
- Finalize the privacy policy, support contact, branding, and store disclosures; test on TestFlight and Android internal distribution before publication.

All features and workshop registrations are free. There is no checkout or payment-service setup.
