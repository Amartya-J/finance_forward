# Finance Forward: iOS submission packet

This packet prepares the submission; it is not evidence of App Store approval or a signed build. Check `readiness.json` only after the named step has actually been completed. Run `npm run ios:release-check` to report remaining blockers without exposing credentials.

## Signing and build

1. Enroll in Apple Developer under the intended owner. Confirm ownership of `org.financeforward.mobile`; change the bundle identifier before the first store record if needed.
2. Sign in to Expo (`npx eas-cli login`), then run `npx eas-cli init` in `apps/mobile`. Set the returned project UUID as `EXPO_PUBLIC_EAS_PROJECT_ID`.
3. Populate the EAS **production** environment with the public Supabase URL and anon key, EAS project UUID, and finalized public privacy/support URLs. Public values are bundled into the app; never provide service-role keys, management tokens, or admin passwords. `apps/mobile/.env.production.local` is available for private local configuration and is ignored by Git.
4. Keep `EXPO_PUBLIC_GOOGLE_AUTH_ENABLED=false` for this release. Email/password login does not require a third-party social login alternative. Enabling Google later requires addressing Apple's equivalent-login requirement.
   Configure custom SMTP and apply `supabase/templates/recovery.html` as the recovery email template in Supabase. This template supplies `{{ .Token }}` for the in-app recovery-code form. Supabase rejected the template change without SMTP; it is not yet applied to the live project. After verifying real inbox delivery, set `EXPO_PUBLIC_PASSWORD_RECOVERY_ENABLED=true`. Production configuration rejects a disabled recovery flow.
5. The production build profile disables demo entry points, uses store distribution and remote build-number increments, and pins Xcode 26.2. Expo SDK 54 supports Apple's current iOS 26 SDK minimum. Recheck Apple's requirements and Expo's image availability immediately before upload.
6. From `apps/mobile`, run `npx eas-cli build --platform ios --profile production`. EAS requires your Expo login and Apple signing authorization. Do not commit certificates, provisioning profiles, `.p8` keys, passwords, or build artifacts.
7. Run `npx eas-cli submit --platform ios --profile production` and choose the tested build. An upload goes to App Store Connect/TestFlight; it does not submit for public review automatically. Select the processed build and complete App Review in App Store Connect.

## Native acceptance checks

Use TestFlight on a physical iPhone and iPad because this app declares tablet support. Verify signup email, password sign-in, password recovery, expired sessions, persistence after relaunch, every Money tool, lesson completion, free RSVP/cancel, Apple Maps links, local reminders, opt-in remote push and opt-out, and account deletion. Include denial of notification permission, poor connectivity, VoiceOver, larger text, and Spanish. A JavaScript export or browser screenshot is not a substitute for these checks.

Confirm the final archive's privacy manifest aggregation and SDK signatures in Xcode Organizer. The app declares no tracking; installed native dependencies carry required-reason API manifests. Verify those manifests in the actual archive and resolve validation warnings before upload. No ATT prompt is required unless tracking is introduced.

## Screenshots and listing

Copy approved text from `metadata.json` and replace every REQUIRED field. Capture actual iPhone and iPad release-candidate screens at dimensions accepted by App Store Connect. Suggested sequence: Home, Money budget, savings goal, a published lesson, and real workshop details. Use a dedicated account populated with fictional personal financial entries. Do not capture admin credentials, other users' posts, device notifications, debug UI, or development demo banners. Existing repository screenshots are browser previews and must not be represented as native App Store screenshots.

Complete Apple's current age-rating questionnaire honestly: the app includes member-generated posts/replies, financial education, and external links. It has no gambling, lending, trading, purchases, or advertising. Let App Store Connect calculate the rating; do not assume a rating because the interface is friendly. This app is not submitted to the Kids category.

## Suggested App Review notes

Finance Forward is a free financial-education and planning app. No purchase or subscription is required. Use the supplied dedicated member credentials for review; the owner administrator account is not required.

- Home shows activity; Money contains budgets, savings, debt estimates, and reminders.
- Learn contains staff-published lessons and quizzes. Events offers free workshop registration and cancellation.
- Community member posts and edits enter a staff review queue before publication. Report controls are available for posts and replies; Block author hides that person's content. More → Settings lists blocked accounts with unblock controls.
- More → Settings → Delete account → Yes, permanently delete removes the Supabase account, personal records, community contributions, and registered avatar files.
- Privacy and support links are available before sign-in and in Settings. Push notification permission is optional.

Provide actual published content and a dedicated reviewer account before submitting these notes. Keep the backend available throughout review. Do not publish invented workshops to make the app appear populated.

## App Privacy answers to verify

The app does not sell data, run advertising, connect bank accounts, or track users across companies. Data stored in Supabase is linked to an account. Disclose the applicable categories in App Store Connect:

- Contact information: name and email, for account functionality.
- Financial information → Other Financial Info: self-entered budgets, savings, debt amounts, and bills, for functionality.
- Location → Coarse Location: selected city, for local content/personalization. The app does not request GPS access.
- User Content: community posts/replies, profile goals, and any uploaded profile photos; for functionality and moderation.
- Identifiers: account ID and any registered device/push identifier, for functionality.
- Usage Data → Product Interaction: course progress, registrations, and recorded video/brochure opens, for functionality and content analytics.

Review these against actual use, retention, hosting providers, and SDK behavior. Public community content may be seen by other signed-in members; public Storage buckets expose uploaded assets. Describe those facts and deletion/backup exceptions in the finalized privacy policy. Do not mark this app as collecting no data.

## Operational blockers

The Supabase backend is live, but public email delivery still needs custom SMTP. Password recovery and real inbox delivery must be verified before release. The privacy page is a draft, support hosting and legal operator details are not finalized, the live content library has not been populated with approved material, and Expo/Apple signing is not connected. Moderation requires named staff who actually review the queue and respond to reports. These are submission blockers, not optional polish.

References: [Apple review guidelines](https://developer.apple.com/app-store/review/guidelines/), [account deletion](https://developer.apple.com/support/offering-account-deletion-in-your-app/), [app privacy details](https://developer.apple.com/app-store/app-privacy-details/), [Expo iOS submission](https://docs.expo.dev/submit/ios/), [Expo iOS 26 SDK guidance](https://expo.dev/blog/app-store-connect-minimum-sdk-26).
