# Finance Forward

Free financial education, practical money tools, and community support for single mothers. Built for English and Spanish, with an Expo participant app, a public website, a Next.js admin dashboard, and a Supabase backend.

## Start here

Use **Node.js 22+** and npm. From a fresh checkout:

```sh
git clone https://github.com/Amartya-J/finance_forward.git
cd finance_forward
npm ci
npm run web
```

Open the URL Expo prints, usually `http://localhost:8081`, and choose **Explore the demo**. No account or backend credentials are needed. Demo changes stay in your browser or device.

To preview the public website, About page, and app together:

```sh
npm run build:web
python3 -m http.server 8133 --directory apps/mobile/dist
```

Visit `http://localhost:8133/` for the website or `http://localhost:8133/demo/?topic=business` to open Business Lab directly. The hosted site uses this same build layout.

## What's inside

| Area          | What you can do                                                                                                                  |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Money         | Build monthly budgets, track savings, plan bills, and compare debt payoff strategies.                                            |
| Learn         | Follow short lessons, read the library, complete quizzes, and track local XP and streaks.                                        |
| Business Lab  | Run **The Little Lemon**, an interactive lemonade stand with customers, weather, inventory, upgrades, and a daily profit report. |
| Investing Lab | Practice buying and selling fictional assets using simulated quotes and cash.                                                    |
| Community     | Share questions and small wins, reply, and explore clearly labeled sample conversations.                                         |
| Workshops     | Find free events and manage registrations; ambassadors can train and check in attendees.                                         |
| Admin         | Manage learning content, workshops, resources, and community operations.                                                         |

All features and workshops are free. There is no checkout or payment integration. Practice games use simulated money.

## Play Business Lab

Start with **$60** and try to grow your cash to **$250** over seven days. You can continue in free play afterward.

1. Read the forecast. Hot weather increases demand; rain reduces street traffic. Conditions can change halfway through a shift.
2. Pick a recipe, set a price, decide how many cups to prepare, and choose your sign budget. Supplies and marketing are paid when you open.
3. Open for a **60-second day**. Neighbors walk past, decide whether to buy, and queue at the stand.
4. Click the stand or **Serve lemonade** to serve the first customer. Their patience bars show how long they will wait.
5. After six servings, **mix a fresh pitcher**. Mixing takes three seconds; a cooler reduces it to two.
6. Review revenue, expenses, wasted cups, missed customers, and profit. Adjust tomorrow's plan and buy persistent upgrades.

The stand reflects the price, pitcher level, queue, weather, and purchased upgrades. Pause whenever you need. Leaving the game pauses the shift; reloading restores it paused. Cash, history, and upgrades use the existing practice save, including saves from the earlier version.

## Repository map

| Path                          | Responsibility                                                                                 |
| ----------------------------- | ---------------------------------------------------------------------------------------------- |
| `apps/mobile/App.tsx`         | Participant app composition, navigation, and shared screen orchestration.                      |
| `apps/mobile/src/features/`   | Feature modules: auth, business, community, learning, money, practice, preferences, resources. |
| `apps/mobile/src/components/` | Reusable UI controls, navigation, and platform-specific icons.                                 |
| `apps/mobile/src/core/`       | Appearance, domain types, app state, and service connections.                                  |
| `apps/mobile/assets/`         | Bundled app artwork and icon font.                                                             |
| `apps/mobile/landing/`        | Public website, About page, and downloadable chapter PDFs.                                     |
| `apps/admin/`                 | Next.js admin dashboard and privacy page.                                                      |
| `packages/shared/`            | Shared definitions and financial calculations.                                                 |
| `supabase/`                   | Database migrations, access policies, seed data, and Edge Functions.                           |
| `tests/`                      | Unit, database, and browser checks.                                                            |
| `scripts/`                    | Project maintenance and release helpers.                                                       |
| `docs/`                       | Product, design, architecture, backend, validation, and release guides.                        |
| `brand/`                      | App identity and store assets.                                                                 |

The business feature separates simulation rules (`engine.ts`), recipe/weather data (`catalog.ts`), the interactive street (`StandScene.tsx`), and controls/reports (`LemonadeGame.tsx`). See [repository conventions](docs/repository.md) before adding a feature.

## Commands

Run commands from the repository root unless stated otherwise.

| Command                     | Purpose                                                                        |
| --------------------------- | ------------------------------------------------------------------------------ |
| `npm run web`               | Start the participant app in a browser with Expo.                              |
| `npm run mobile`            | Start Expo for a development build on a device.                                |
| `npm run admin`             | Start the admin dashboard at `http://localhost:3000`.                          |
| `npm run build:web`         | Export the public website and participant demo to `apps/mobile/dist/`.         |
| `npm run build`             | Create the production admin build.                                             |
| `npm run typecheck`         | Check TypeScript across workspaces.                                            |
| `npm test`                  | Run unit tests and the isolated database policy harness.                       |
| `npm run test:business`     | Run the Business Lab browser check against a built preview on port 8133.       |
| `npm run test:ui`           | Run the broader participant/admin browser suite against running local servers. |
| `npm run ios:release-check` | Validate required iOS release configuration.                                   |
| `npm run format`            | Format application source, tests, and project documentation.                   |

The browser checks use locally installed Google Chrome by default. Set `PLAYWRIGHT_CHANNEL` to override the channel. Business Lab's browser check accepts `MOBILE_URL` to override `http://localhost:8133/demo/?topic=business`.

## Connect real accounts and data

The demo works without secrets. For a live installation:

1. Follow [backend setup](docs/backend.md) to configure Supabase and apply migrations.
2. Copy each app's `.env.example` into its local environment file and supply the project URL and public key.
3. Keep service-role credentials on the admin server only. Never place them in `EXPO_PUBLIC_` or `NEXT_PUBLIC_` variables.
4. Configure authentication email delivery, redirect URLs, and optional Google login.
5. Restart the development servers after changing configuration.

Demo data does not migrate into live accounts. Business and investing practice progress remains local to the device. See [backend configuration status](docs/live-backend.md) and [admin deployment](docs/admin-deployment.md).

## Mobile builds and releases

The app targets Expo SDK 54. Use a matching development build for device testing, native maps, and remote notifications. From `apps/mobile/`:

```sh
npx eas-cli login
npx eas-cli init
npx eas-cli build --profile development --platform android
# Or: npx eas-cli build --profile development --platform ios
```

iOS builds require Apple signing and registered devices. See the [release guide](docs/release.md) and [App Store submission packet](docs/app-store/submission.md). A successful web build does not establish native-device or store readiness.

## More context

- [Product scope](PRODUCT.md)
- [Design principles](DESIGN.md)
- [Repository conventions](docs/repository.md)
- [Business Lab rules and persistence](docs/business-lab.md)
- [Validation and launch steps](docs/validation.md)

Sample courses, resources, forum conversations, and game scenarios are demonstration content. Debt calculations estimate fixed-rate monthly payments and exclude fees and lender-specific rounding.
