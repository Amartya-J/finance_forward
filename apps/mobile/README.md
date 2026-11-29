# Finance Forward web

The public site is in `landing/`. The existing Expo app is available as a demo at `/demo/`.

Run `node build-web.mjs` from this directory to create `dist/` for Vercel. The build exports the Expo web app, places its entry page at `/demo/`, and copies the public site to `/` and `/about/`.

From the repository root, use `npm run web` for development or `npm run build:web` for the combined website build. See the [root README](../../README.md) for setup and [repository conventions](../../docs/repository.md) for the feature layout.
