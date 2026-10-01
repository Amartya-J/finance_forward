# Admin production deployment on Vercel

## Project settings

Import this repository as a Vercel project. Select **Next.js**, set **Root Directory** to `apps/admin`, and enable **Include source files outside of the Root Directory in the Build Step**. Select **Node.js 22.x** explicitly (the repository's `>=22` range alone does not pin the major version). Use the committed `apps/admin/vercel.json`: installation runs `npm ci` at the workspace root; build runs `npm run build` from the app. Leave Output Directory at the Next.js default. Set the intended production Git branch and domain in the dashboard.

## Exact application environment

Set these in Vercel **Settings → Environment Variables → Production** before building:

| Name                            | Value source                                                                     | Exposure                           |
| ------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase project URL; this backend is `https://zxbipjvcppmbteqlyirw.supabase.co` | Public; compiled into browser code |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same project's publishable key (`sb_publishable_…`) or legacy `anon` key         | Public; compiled into browser code |
| `SUPABASE_SERVICE_ROLE_KEY`     | Same project's server secret key (`sb_secret_…`) or legacy `service_role` key    | Server only; mark Sensitive        |

The existing ignored `apps/admin/.env.local` contains the local configuration. Do not paste its contents into chat, commit it, or copy the service key into any `NEXT_PUBLIC_` variable. No Supabase database password, provisioning access token, Expo credential, or Vercel deployment token is required by this application. `VERCEL_ENV` is supplied by Vercel; do not define it manually there.

Use a separate staging Supabase project for Preview variables. An unconfigured Preview can run the fictional demo; any partially configured live environment fails validation. Production requires all three variables. Next config rejects recognizable private Supabase keys in public variables without printing their values. Changing environment values requires a new deployment; public keys are fixed at build time. Build production with Production variables rather than reusing a build made against staging.

## Access behavior and verification

`/` intentionally opens the fictional local-storage demo. Choose **Connect live workspace** to sign in. The demo is public and does not expose backend data. Every GET and POST to `/api/admin` verifies the access token through Supabase Auth and reads the current `profiles.role` using the user's client. Only `admin` may reach the service-role client. Missing/invalid sessions return 401, members and ambassadors return 403, and revocation takes effect on the next request. API responses use `Cache-Control: no-store`. The UI refreshes live data every minute and on focus; already displayed data is not remotely erased at the instant a role changes.

An owner admin is already provisioned. Manage additional administrators only through trusted Supabase administration; public signup metadata and the admin People editor cannot grant this role.

For local verification, run `npm run build`, then `npm run start --workspace=@finance-forward/admin`. In another terminal run `npm run test:admin:live`. Optional `ADMIN_URL=https://your-domain` targets the deployed app. This opt-in test reads the ignored admin environment, creates one disposable account, tests member/ambassador/admin/revoked roles on GET and POST, and deletes the account in a finally block. Authorized POST uses an invalid action to avoid writing content. It checks `/privacy` unauthenticated and never logs credentials, tokens, or dashboard response bodies. Use the matching backend environment for the target deployment. `npm test` covers build safeguards and local RLS regressions without the live backend.

## Final dashboard checklist

1. Save the project settings and Production environment variables above, then deploy the intended commit. Check build status and attach the final HTTPS domain.
2. Review Vercel Deployment Protection. The final `/privacy` URL must return 200 in a signed-out/incognito browser without a Vercel login or bypass token. Keep Preview protection if desired; application API authorization still applies independently.
3. In Supabase Authentication → URL Configuration, configure the intended production Site URL and exact required redirect URLs alongside existing mobile callbacks. Admin password sign-in itself uses no redirect. Configure SMTP for public signup/recovery delivery if those flows are being released.
4. For browser clients calling Edge Functions directly, add their exact production origins to the Supabase **Edge Function secret** `ALLOWED_ORIGINS` (comma-separated, no spaces). Preserve needed existing origins. This is not a Vercel variable: admin notification dispatch calls the function server-to-server and does not require a browser CORS exception.
5. Verify `/privacy` and admin sign-in on the deployed domain, non-admin denial, and logout. Run the focused test above against the final deployment where practical. Do not send a real push notification merely to test the gate.
6. Before public launch, finalize the existing privacy draft with operator legal identity, contact, retention periods, effective date, and actual provider details. The route is deployable, but its draft text is not a finalized notice. Set the mobile app's `EXPO_PUBLIC_PRIVACY_URL` to the final public HTTPS `/privacy` URL when preparing its release.

References: [Vercel monorepo settings](https://vercel.com/docs/monorepos/monorepo-faq), [environment variables](https://vercel.com/docs/environment-variables).

## Repository preparation verification

Verified locally against the production Next.js build and connected Supabase backend: unauthenticated `/privacy` returned 200; missing/invalid sessions returned 401; member and ambassador requests returned 403; an admin GET returned 200 and an invalid admin POST reached validation (400); role revocation returned 403 on the next GET and POST. All API responses checked used `no-store`. The disposable account was removed. Production-environment build, admin typecheck, 12 unit tests, and the local migration/RLS suite passed. The configured service key was absent from all 19 public build files. Vercel-hosted routing, response headers, deployment protection, and the final domain still require the dashboard deployment checks above.
