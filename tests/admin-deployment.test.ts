import { createRequire } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";
const { deploymentProblems } = createRequire(import.meta.url)(
  "../apps/admin/deployment-env.cjs",
);
const valid = {
  VERCEL_ENV: "production",
  NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "sb_publishable_test",
  SUPABASE_SERVICE_ROLE_KEY: "sb_secret_test",
};
test("production requires all three live variables; local demo stays available", () => {
  assert.deepEqual(deploymentProblems({}), []);
  assert.deepEqual(deploymentProblems(valid), []);
  assert.equal(deploymentProblems({ VERCEL_ENV: "production" }).length, 3);
  assert(
    deploymentProblems({
      NEXT_PUBLIC_SUPABASE_URL: valid.NEXT_PUBLIC_SUPABASE_URL,
    }).length,
  );
  assert(
    deploymentProblems({
      ...valid,
      NEXT_PUBLIC_SUPABASE_URL: "http://localhost:54321",
    }).length,
  );
});
test("private credentials cannot enter public variables or validation output", () => {
  const jwt =
    "header." +
    Buffer.from(JSON.stringify({ role: "service_role" })).toString(
      "base64url",
    ) +
    ".signature";
  for (const secret of [valid.SUPABASE_SERVICE_ROLE_KEY, jwt]) {
    const result = deploymentProblems({
      ...valid,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: secret,
    });
    assert(result.length);
    assert(!result.join().includes(secret));
  }
});
