# Finance Forward

A free app for financial education and practical money tools for single mothers across Austin, Leander, Dallas, Fort Worth, Houston, and San Antonio. All features and workshop registrations are free. No payment provider is required.

## Download the project

**Easiest way:** open [Finance Forward on GitHub](https://github.com/Amartya-J/useless_repo), choose **Code → Download ZIP**, and extract the folder. Open a terminal in the extracted folder.

**Using Git:**

```sh
git clone https://github.com/Amartya-J/useless_repo.git Finance_Forward
cd Finance_Forward
```

Install [Node.js 22 or newer](https://nodejs.org/en/download) first; it includes npm. Check your installation with `node --version` and `npm --version`.

This download contains the source code. There is not yet an App Store listing or a downloadable signed iPhone/Android release. You can try the app in a browser immediately with the instructions below; a device build requires the Expo setup farther down.

## Try the free app in your browser

In the project folder, run:

```sh
npm ci
npm run web --workspace=@finance-forward/mobile
```

Open the local URL printed in the terminal (usually `http://localhost:8081`), then select **Explore the demo**. Try the budget builder, savings goals, debt calculator, courses, community, and free workshop RSVPs. Select **Explore ambassador demo** to try training and attendee check-in.

No account, API key, or payment information is needed for the demo. It uses sample data saved in this browser/device. It does not contact real workshop organizers or send notifications. Clear the demo through **More → Settings → Delete account** when you want to reset it.

## Run the admin dashboard

Use Node 22 or newer and npm. From this directory:

```sh
npm run admin
```

Open http://localhost:3000 for the admin dashboard. With no environment variables, the apps run a clearly labeled demo using sample data. Demo edits stay on your device/browser and do not create real registrations or send notifications.

You can run the app and dashboard at the same time in separate terminal windows. Stop either server with **Ctrl+C**.

## Run on iPhone or Android

```sh
npm run mobile
# Browser preview of the participant app:
npm run web --workspace=@finance-forward/mobile
```

Native maps and remote push notifications need a development build on a supported device. The web preview provides the core demo experience. This app targets Expo SDK 54; use a matching development build instead of assuming the latest Expo Go is compatible.

To create an installable development build:

```sh
cd apps/mobile
npx eas-cli login
npx eas-cli init
# Choose the platform you want:
npx eas-cli build --profile development --platform android
npx eas-cli build --profile development --platform ios
```

Set your Expo project ID in `apps/mobile/.env` using `.env.example` as a template. Follow the EAS installation link for the finished build, then start Metro with `npm run mobile` from the project root. Physical iPhone builds need Apple signing and registered devices; Android preview builds can be installed from the EAS download link. See [the release guide](docs/release.md) for production builds.

### Troubleshooting

- **`node` or `npm` not found:** install Node, then close and reopen your terminal.
- **Port already in use:** stop the old server, or start the mobile preview with `npm run web --workspace=@finance-forward/mobile -- --port 8082`.
- **Missing dependencies:** run `npm ci` in the project root, not inside an individual app folder.
- **Expo Go reports an SDK mismatch:** use the development build instructions above.
- **Live sign-in is unavailable:** the demo works without credentials; follow the backend setup below to enable real accounts.

## Project layout

- `apps/mobile`: Expo participant and ambassador application.
- `apps/admin`: Next.js administrative dashboard and hosted privacy page.
- `packages/shared`: city and role definitions, money formatting, and tested debt calculations.
- `supabase`: database migrations, example content, access policies, and Edge Functions.
- `docs`: setup, validation, and release instructions.

## Connect the live backend

Finance Forward now has a provisioned Supabase backend. See [the live project and configuration status](docs/live-backend.md). The original development machine is connected; fresh downloads use the demo until environment files are supplied.

1. Create a Supabase project. Apply migrations and seed content using the Supabase CLI; see [backend setup](docs/backend.md).
2. Copy `apps/mobile/.env.example` to `apps/mobile/.env`, and `apps/admin/.env.example` to `apps/admin/.env.local`.
3. Fill the public project URL and anon key. Keep the service role key exclusively on servers. Never add it to an `EXPO_PUBLIC_` or `NEXT_PUBLIC_` variable.
4. Configure an SMTP sender for public signup emails and redirect allowlists for your real app scheme and browser URL. Google login is optional: configure its OAuth client in Google and Supabase, then set `EXPO_PUBLIC_GOOGLE_AUTH_ENABLED=true`.
5. Create the first administrator through the Supabase dashboard and assign its profile role there. Signing up must not grant administrator access.
6. Configure the Expo project and notification credentials. Supply your actual privacy and support URLs before distribution.

Restart local servers after changing environment variables. Demo state does not migrate into production accounts.

## Validation

```sh
npm test
npm run typecheck
npm run build
```

The automated checks cover debt calculations, CMS input validation, and database access policies. With the participant preview running on port 8081, the admin server on port 3000, and Google Chrome installed, run `npm run test:ui` for the browser workflow checks. `MOBILE_URL`, `ADMIN_URL`, and `PLAYWRIGHT_CHANNEL` can override the test defaults.

See [validation results and remaining launch steps](docs/validation.md). The source is formatted with Prettier; `npm run format` applies the project formatting.

See [release checklist](docs/release.md) for device testing and store submission. External account setup, device notifications, and store submission require the project owner's service accounts and credentials; a successful local build does not establish these integrations are live.

For iOS, use the [App Store submission packet](docs/app-store/submission.md), listing metadata, and `npm run ios:release-check`. Production builds reject incomplete live configuration and exclude demo entry points. Apple/Expo signing, public email delivery, finalized privacy/support pages, approved content, and TestFlight verification remain required.

## Data and calculations

Sample courses and resources are demonstration content, not vetted service listings. Replace and review them before launch. The payoff calculator is an estimate with fixed interest rates, monthly compounding, and a fixed payment budget; it excludes fees and lender-specific rounding rules.

## Preview

Participant app, shown in Spanish:

![Finance Forward participant demo](docs/screenshots/participant.png)

Administrative dashboard:

![Finance Forward administrative demo](docs/screenshots/admin.png)

Interface refinement follows the [Impeccable design guidance](https://github.com/pbakaus/impeccable), documented in [DESIGN.md](DESIGN.md).
