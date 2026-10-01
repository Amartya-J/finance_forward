// Opt-in: creates one disposable auth account, changes only its role, and deletes it.
// Does not print credentials, tokens, responses, or real dashboard records.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const env = {
  ...parseEnv(readFileSync("apps/admin/.env.local", "utf8")),
  ...process.env,
};
const base = process.env.ADMIN_URL || "http://localhost:3000";
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  options,
);
const client = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  options,
);
function check(result, label) {
  if (result.error) throw new Error(`${label} failed`);
  return result.data;
}
async function gate(method, token, expected) {
  const response = await fetch(`${base}/api/admin`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "Content-Type": "application/json",
    },
    // Authorized POST deliberately fails validation, without making a write.
    ...(method === "POST" ? { body: "{}" } : {}),
  });
  assert.equal(response.status, expected, `${method} role gate`);
  assert.equal(response.headers.get("cache-control"), "no-store");
  await response.body?.cancel();
}
let id;
try {
  const privacy = await fetch(`${base}/privacy`, { redirect: "manual" });
  assert.equal(privacy.status, 200);
  assert.match(await privacy.text(), /Finance Forward privacy policy/);
  console.log("PASS public privacy route without authentication");
  for (const method of ["GET", "POST"]) {
    await gate(method, undefined, 401);
    await gate(method, "invalid-token", 401);
  }
  const email = `ff-admin-gate-${randomUUID()}@example.invalid`;
  const password = randomUUID() + "aA1!";
  id = check(
    await service.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    }),
    "Create test account",
  ).user.id;
  const token = check(
    await client.auth.signInWithPassword({ email, password }),
    "Test login",
  ).session.access_token;
  for (const role of ["mom", "ambassador", "admin", "mom"]) {
    check(
      await service
        .from("profiles")
        .update({ role })
        .eq("id", id)
        .select("id")
        .single(),
      "Set test role",
    );
    await gate("GET", token, role === "admin" ? 200 : 403);
    await gate("POST", token, role === "admin" ? 400 : 403);
  }
  console.log(
    "PASS missing/invalid sessions, member and ambassador denial, admin access, immediate revocation; GET and POST are not cached",
  );
} catch {
  console.error(
    "FAIL admin deployment verification; no credentials or response bodies logged.",
  );
  process.exitCode = 1;
} finally {
  if (id) {
    const result = await service.auth.admin.deleteUser(id);
    if (result.error) {
      console.error(
        "FAIL disposable account cleanup; inspect Supabase users prefixed ff-admin-gate-.",
      );
      process.exitCode = 1;
    } else console.log("PASS disposable account removed");
  }
}
