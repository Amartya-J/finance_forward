import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { createRequire } from "node:module";
const { releaseProblems } = createRequire(import.meta.url)(
  "../apps/mobile/release-config.cjs",
);
let local = {};
for (const file of ["apps/mobile/.env", "apps/mobile/.env.production.local"]) {
  try {
    Object.assign(local, parseEnv(readFileSync(file, "utf8")));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
const env = { ...local, ...process.env, EXPO_PUBLIC_APP_MODE: "production" };
const problems = releaseProblems(env);
const readiness = JSON.parse(
  readFileSync("docs/app-store/readiness.json", "utf8"),
);
for (const [name, complete] of Object.entries(readiness))
  if (complete !== true) problems.push(`Release evidence missing: ${name}`);
for (const key of ["EXPO_PUBLIC_PRIVACY_URL", "EXPO_PUBLIC_SUPPORT_URL"]) {
  if (!env[key] || !env[key].startsWith("https://")) continue;
  try {
    const response = await fetch(env[key], {
      signal: AbortSignal.timeout(15000),
    });
    const body = await response.text();
    if (
      !response.ok ||
      /draft for deployment review|to be supplied|not a finalized legal notice/i.test(
        body,
      )
    )
      problems.push(`${key} must serve a finalized, publicly accessible page.`);
  } catch {
    problems.push(`${key} could not be reached.`);
  }
}
if (problems.length) {
  console.error(
    "NOT READY for App Store submission:\n" +
      problems.map((p) => "- " + p).join("\n"),
  );
  process.exitCode = 1;
} else
  console.log(
    "Release checklist passed. Select the verified signed build in App Store Connect for review.",
  );
