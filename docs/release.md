# Release checklist

All app features and workshops are free. There is no payment integration.

Start with the [iOS submission packet](app-store/submission.md), listing metadata, and evidence checklist. `npm run ios:release-check` reports blockers; a failed check means the app must not be represented as ready for submission.

## Service setup

- Create Supabase, Expo/EAS, Vercel, and store developer accounts owned by Finance Forward.
- Apply migrations to a staging project first and verify cross-account access restrictions.
- Configure email confirmation, password recovery, rate limits, production redirect URLs, and Google OAuth.
- Deploy Edge Functions and set server secrets using the Supabase CLI or dashboard.
- Set the Expo project ID and push credentials. Test preference opt-outs and notification delivery on physical devices.
- Replace all demo content with reviewed educational materials and verified community resources.

## Native builds

From `apps/mobile`, sign in to your Expo account, link an EAS project, and fill its project ID in your environment.

```sh
npx eas-cli login
npx eas-cli init
npx eas-cli build --profile development --platform ios
npx eas-cli build --profile development --platform android
npx eas-cli build --profile production --platform ios
npx eas-cli build --profile production --platform android
```

Install development builds on real devices. Confirm login, logout, expired sessions, offline failures, notification permission refusal, map rendering, workshop registration, and account deletion. Test VoiceOver/TalkBack, large text, narrow screens, and Spanish copy.

## Store submission

- Confirm organization ownership of `org.financeforward.mobile` or choose your registered bundle ID.
- Replace placeholder branding with approved 1024px app artwork.
- Publish and review a privacy policy describing actual processing, retention, deletion, subprocessors, and contact details. The included privacy page is a draft requiring organizational review.
- Provide a working support URL, store screenshots, review credentials, and accurate data safety/privacy disclosures.
- Verify in-app account deletion removes personal records and revokes the login session.
- Review Google login requirements and any additional sign-in options needed for iOS distribution.
- Test moderation and report handling for community content before opening registration publicly.
- Complete TestFlight/internal Android testing and then submit from the app directory:

```sh
npx eas-cli submit --platform ios
npx eas-cli submit --platform android
```

Store approval and external service provisioning are separate from local code completion.

## Web deployment

Import the monorepo into Vercel and select `apps/admin` as the root directory. Supply the admin environment variables there, deploy a preview, test the admin role gate with a non-admin account, then configure the production domain. Verify the public `/privacy` URL without authentication.

See [Admin production deployment](admin-deployment.md) for exact Vercel settings, environment variables, verification, and remaining dashboard steps.
