# Live Supabase backend

Provisioned September 18, 2026 on the free plan.

- Organization and project: Finance Forward
- Project reference: `zxbipjvcppmbteqlyirw`
- Region: US East (Northern Virginia)
- [Supabase dashboard](https://supabase.com/dashboard/project/zxbipjvcppmbteqlyirw)
- API endpoint: `https://zxbipjvcppmbteqlyirw.supabase.co`

All five migrations are applied, including the September 21 community review queue and private blocking lists. Database tables, row-level access policies, storage buckets, badge definitions, and the authenticated `delete-account` and `admin-push` Edge Functions are deployed. Fictional workshops and sample content have not been seeded into the live project.

On the development machine, `apps/mobile/.env` and `apps/admin/.env.local` connect the apps to this project. Both files are ignored by Git. The service-role key exists only in the admin server environment. A fresh clone still defaults to the demo until its own environment files are configured.

Run `npm run web --workspace=@finance-forward/mobile` for the participant app and `npm run admin` in another terminal for the dashboard. The participant welcome screen offers real sign-in alongside the separate demo. Choose **Connect live workspace** in the admin dashboard to sign in with an approved administrator account.

## Verification

`npm run test:live` uses the local admin environment to create disposable users and content. It verifies password authentication, onboarding, role protection, private budgets, automatic badges, free RSVP/cancellation, server grading, real Storage uploads and owner restrictions, authenticated functions, and account-deletion cascades. It cleans up the test data. It never prints credentials or sessions.

With both local servers running and Chrome installed, `FF_LIVE_UI=1 npm run test:live` additionally checks participant browser login and persistent database writes, administrator browser login, and immediate API access denial after administrator privileges are revoked.

## Subsequent backend deployments

Run `npm run backend:deploy`. It uses the official Supabase CLI pinned to 2.117.0 and reads `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, and `SUPABASE_PROJECT_ID` from the environment or the ignored `supabase/.env.provisioning.local` file. This applies pending migrations and updates both functions without importing demo seed data. The provisioning file is private local configuration; never commit or share it.

## Remaining service setup

- Email/password authentication is enabled, email confirmation is required, and new passwords require 10 characters. Public signup email delivery needs a custom SMTP provider: Supabase's built-in sender only delivers to project team members. See [Supabase email setup](https://supabase.com/docs/guides/auth/auth-smtp).
- Google login needs a Google OAuth client and secret. Its button is hidden until the provider is configured and `EXPO_PUBLIC_GOOGLE_AUTH_ENABLED=true` is set.
- Auth redirects currently allow localhost ports 8081, 8083, 3000, and the native `financeforward://auth/callback` scheme. Add the final hosted origins before distribution. Edge Function CORS permits those three localhost origins; native requests without an Origin are supported.
- Device push delivery needs an Expo project and native notification credentials. The deployed notification function enforces the caller's live administrator role.
- The owner administrator account is provisioned. Public signup cannot create administrator privileges.
- Publish approved learning content and actual workshops using the live dashboard. Review privacy/support information before public release.

The backend deployment does not publish the web frontend or generate signed native app packages.
