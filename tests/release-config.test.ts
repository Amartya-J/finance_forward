import { createRequire } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";
const { releaseProblems } = createRequire(import.meta.url)(
  "../apps/mobile/release-config.cjs",
);
const valid = {
  EXPO_PUBLIC_EAS_PROJECT_ID: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  EXPO_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
  EXPO_PUBLIC_SUPABASE_ANON_KEY: "sb_publishable_test",
  EXPO_PUBLIC_PRIVACY_URL: "https://financeforward.org/privacy",
  EXPO_PUBLIC_SUPPORT_URL: "https://financeforward.org/support",
  EXPO_PUBLIC_APP_MODE: "production",
  EXPO_PUBLIC_PASSWORD_RECOVERY_ENABLED: "true",
};
test("store builds require real backend, legal/support URLs and Expo project", () => {
  assert.equal(releaseProblems(valid).length, 0);
  assert(releaseProblems({}).length >= 5);
  assert(
    releaseProblems({
      ...valid,
      EXPO_PUBLIC_PRIVACY_URL: "http://localhost:3000/privacy",
    }).length,
  );
  assert(
    releaseProblems({ ...valid, EXPO_PUBLIC_APP_MODE: "development" }).length,
  );
});
test("store builds reject private client credentials and unready Google login", () => {
  assert(
    releaseProblems({
      ...valid,
      EXPO_PUBLIC_SUPABASE_ANON_KEY: "sb_secret_not-a-real-key",
    }).length,
  );
  const jwt =
    "header." +
    Buffer.from(JSON.stringify({ role: "service_role" })).toString(
      "base64url",
    ) +
    ".signature";
  assert(
    releaseProblems({ ...valid, EXPO_PUBLIC_SUPABASE_ANON_KEY: jwt }).length,
  );
  assert(
    releaseProblems({ ...valid, EXPO_PUBLIC_GOOGLE_AUTH_ENABLED: "true" })
      .length,
  );
});
