// Opt-in integration test. Creates disposable accounts and rows, then removes them.
// Uses ignored apps/admin/.env.local; never prints credentials or sessions.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const env = {
  ...parseEnv(readFileSync("apps/admin/.env.local", "utf8")),
  ...process.env,
};
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
assert(
  url && anon && env.SUPABASE_SERVICE_ROLE_KEY,
  "Live backend environment is required",
);
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(url, env.SUPABASE_SERVICE_ROLE_KEY, options);
const users = [],
  workshops = [],
  courses = [];
function ok(result, label) {
  if (result.error)
    throw new Error(
      `${label}: ${result.error.code || result.error.name || "request failed"}`,
    );
  return result.data;
}
async function edge(name, token, body) {
  const response = await fetch(`${url}/functions/v1/${name}`, {
    method: "POST",
    headers: {
      apikey: anon,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}
try {
  for (let n = 0; n < 2; n++) {
    const email = `ff-integration-${randomUUID()}@example.invalid`,
      password = randomUUID() + "aA1!";
    const user = ok(
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          name: "Disposable integration account",
          city: "Austin",
          role: "admin",
        },
      }),
      "Create disposable user",
    ).user;
    users.push({ id: user.id });
    const client = createClient(url, anon, options);
    const login = ok(
      await client.auth.signInWithPassword({ email, password }),
      "Password login",
    );
    Object.assign(users[n], {
      client,
      token: login.session.access_token,
      email,
      password,
    });
  }
  const [a, b] = users;
  const profile = ok(
    await a.client.from("profiles").select("*").eq("id", a.id).single(),
    "Read profile",
  );
  assert.equal(profile.role, "mom");
  assert.equal(profile.city, "Austin");
  assert(
    (await a.client.from("profiles").update({ role: "admin" }).eq("id", a.id))
      .error,
    "Role escalation denied",
  );
  console.log(
    "PASS live password login, profile provisioning, role protection",
  );
  ok(
    await a.client.from("budgets").insert({
      user_id: a.id,
      category: "Integration test",
      amount: 25,
      type: "income",
      month: "2026-09-01",
    }),
    "Create budget",
  );
  assert.equal(
    ok(
      await b.client.from("budgets").select("id").eq("user_id", a.id),
      "Other user read",
    ).length,
    0,
  );
  assert(
    (
      await b.client.from("budgets").insert({
        user_id: a.id,
        category: "Forbidden",
        amount: 1,
        type: "income",
        month: "2026-09-01",
      })
    ).error,
  );
  assert(
    ok(await a.client.from("user_badges").select("id"), "Budget badge").length >
      0,
  );
  console.log("PASS live budget persistence, cross-user isolation, badges");
  const workshop = ok(
    await admin
      .from("workshops")
      .insert({
        title: "Disposable integration workshop",
        city: "Austin",
        location: "Automated test only",
        date: new Date(Date.now() + 86400000).toISOString(),
        published: true,
      })
      .select("id")
      .single(),
    "Create test workshop",
  );
  workshops.push(workshop.id);
  ok(
    await a.client.rpc("register_free_workshop", { workshop_id: workshop.id }),
    "Free RSVP",
  );
  ok(
    await a.client.rpc("register_free_workshop", { workshop_id: workshop.id }),
    "Duplicate RSVP",
  );
  assert.equal(
    ok(
      await a.client
        .from("registrations")
        .select("id")
        .eq("workshop_id", workshop.id),
      "Read RSVP",
    ).length,
    1,
  );
  ok(
    await a.client
      .from("registrations")
      .delete()
      .eq("workshop_id", workshop.id),
    "Cancel RSVP",
  );
  console.log("PASS live free RSVP, duplicate prevention, cancellation");
  const course = ok(
    await admin
      .from("courses")
      .insert({
        title: "Disposable integration course",
        published: true,
        lessons: [{ id: "one", title: "Test", body: "Test" }],
        quiz: [{ question: "Test?", options: ["Yes", "No"], answerIndex: 0 }],
      })
      .select("id")
      .single(),
    "Create test course",
  );
  courses.push(course.id);
  ok(
    await a.client
      .from("course_progress")
      .insert({ course_id: course.id, completed_lessons: [0] }),
    "Save progress",
  );
  const completion = ok(
    await a.client.rpc("complete_course", {
      target_course: course.id,
      answers: [0],
    }),
    "Grade quiz",
  );
  assert((Array.isArray(completion) ? completion[0] : completion).completed_at);
  console.log("PASS live lesson progress and server-graded completion");
  const post = ok(
    await a.client
      .from("forum_posts")
      .insert({
        user_id: a.id,
        title: "Disposable review test",
        body: "A post awaiting review",
      })
      .select()
      .single(),
    "Queue community post",
  );
  assert.equal(post.hidden, true);
  assert.equal(
    ok(
      await b.client.from("forum_posts").select("id").eq("id", post.id),
      "Hidden before approval",
    ).length,
    0,
  );
  ok(
    await admin
      .from("forum_posts")
      .update({ hidden: false, flagged: false })
      .eq("id", post.id),
    "Approve test post",
  );
  assert.equal(
    ok(
      await b.client.from("forum_posts").select("id").eq("id", post.id),
      "Visible after approval",
    ).length,
    1,
  );
  ok(
    await b.client.from("community_blocks").insert({ blocked_user_id: a.id }),
    "Block test author",
  );
  assert.equal(
    ok(
      await b.client.from("forum_posts").select("id").eq("id", post.id),
      "Blocked author hidden",
    ).length,
    0,
  );
  ok(
    await b.client
      .from("community_blocks")
      .delete()
      .eq("blocked_user_id", a.id),
    "Unblock author",
  );
  assert.equal(
    ok(
      await b.client.from("forum_posts").select("id").eq("id", post.id),
      "Unblocked author visible",
    ).length,
    1,
  );
  ok(
    await a.client
      .from("forum_posts")
      .update({ body: "Edited review test" })
      .eq("id", post.id),
    "Queue edited content",
  );
  assert.equal(
    ok(
      await b.client.from("forum_posts").select("id").eq("id", post.id),
      "Edit hidden pending review",
    ).length,
    0,
  );
  console.log(
    "PASS live pre-publication moderation, edits, user blocking and unblocking",
  );
  const avatar = `${a.id}/integration.png`;
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aV9sAAAAASUVORK5CYII=",
    "base64",
  );
  ok(
    await a.client.storage
      .from("avatars")
      .upload(avatar, png, { contentType: "image/png" }),
    "Upload avatar",
  );
  assert(
    (
      await b.client.storage
        .from("avatars")
        .upload(`${a.id}/forbidden.png`, png, { contentType: "image/png" })
    ).error,
  );
  console.log("PASS live storage upload and owner restriction");
  if (process.env.FF_LIVE_UI === "1") {
    const { chromium, expect } = await import("@playwright/test");
    const browser = await chromium.launch({
      channel: process.env.PLAYWRIGHT_CHANNEL || "chrome",
      headless: true,
    });
    try {
      const page = await browser.newPage();
      await page.goto(process.env.MOBILE_URL || "http://localhost:8081", {
        timeout: 120000,
      });
      if (process.env.FF_TEST_RECOVERY === "1") {
        const recovery = ok(
          await admin.auth.admin.generateLink({
            type: "recovery",
            email: a.email,
          }),
          "Generate disposable recovery code",
        );
        const newPassword = randomUUID() + "aA1!";
        await page
          .getByRole("button", { name: "Forgot password?", exact: true })
          .click();
        await page.getByLabel("Recovery email", { exact: true }).fill(a.email);
        await page
          .getByLabel("Recovery code", { exact: true })
          .fill(recovery.properties.email_otp);
        await page
          .getByLabel("New password (10+ characters)", { exact: true })
          .fill(newPassword);
        await page
          .getByRole("button", { name: "Save new password", exact: true })
          .click();
        await expect(
          page.getByText("Welcome back", { exact: true }),
        ).toBeVisible({ timeout: 30000 });
        const renewed = ok(
          await a.client.auth.signInWithPassword({
            email: a.email,
            password: newPassword,
          }),
          "Verify recovered password",
        );
        a.password = newPassword;
        a.token = renewed.session.access_token;
        console.log(
          "PASS in-app recovery code and password change (delivery bypassed for disposable test)",
        );
      }
      await page.getByLabel("Email", { exact: true }).fill(a.email);
      await page
        .getByLabel("Password (10+ characters)", { exact: true })
        .fill(a.password);
      await page.getByLabel("Sign in", { exact: true }).click();
      await expect(
        page.getByRole("tab", { name: "Money", exact: true }),
      ).toBeVisible({ timeout: 30000 });
      await page.getByRole("tab", { name: "Money", exact: true }).click();
      await page
        .getByLabel("Category", { exact: true })
        .fill("Live browser test");
      await page.getByLabel("Monthly amount", { exact: true }).fill("42");
      await page
        .getByRole("button", { name: "Add entry", exact: true })
        .click();
      await expect(page.getByText(/Live browser test ·/)).toBeVisible();
      await page.reload();
      await page.getByRole("tab", { name: "Money", exact: true }).click();
      await expect(page.getByText(/Live browser test ·/)).toBeVisible();
      assert.equal(
        ok(
          await admin
            .from("budgets")
            .select("id")
            .eq("user_id", a.id)
            .eq("category", "Live browser test"),
          "Verify browser write",
        ).length,
        1,
      );
      console.log("PASS participant browser login and live budget persistence");
      ok(
        await admin.from("profiles").update({ role: "admin" }).eq("id", b.id),
        "Temporary test admin",
      );
      const adminUrl = process.env.ADMIN_URL || "http://localhost:3000";
      await page.goto(adminUrl);
      await page
        .getByRole("button", { name: "Connect live workspace" })
        .click();
      await page.getByLabel("Email", { exact: true }).fill(b.email);
      await page.getByLabel("Password", { exact: true }).fill(b.password);
      await page.getByRole("button", { name: "Sign in securely" }).click();
      await expect(
        page.getByText("Connected securely", { exact: true }),
      ).toBeVisible({ timeout: 30000 });
      assert.equal(
        (
          await fetch(`${adminUrl}/api/admin`, {
            headers: { Authorization: `Bearer ${b.token}` },
          })
        ).status,
        200,
      );
      ok(
        await admin.from("profiles").update({ role: "mom" }).eq("id", b.id),
        "Revoke temporary admin",
      );
      assert.equal(
        (
          await fetch(`${adminUrl}/api/admin`, {
            headers: { Authorization: `Bearer ${b.token}` },
          })
        ).status,
        403,
      );
      console.log(
        "PASS admin browser login, live data and immediate role revocation",
      );
    } finally {
      await browser.close();
    }
  }
  assert.equal((await edge("delete-account", "invalid-token", {})).status, 401);
  const denied = await edge("admin-push", a.token, {
    title: "Test",
    body: "Test",
  });
  assert.equal(
    denied.status,
    403,
    `Non-admin function should return 403; got ${denied.status}: ${JSON.stringify(denied.body)}`,
  );
  assert.equal((await edge("delete-account", a.token, {})).status, 400);
  const deleted = await edge("delete-account", a.token, { confirm: "DELETE" });
  assert.equal(
    deleted.status,
    200,
    `Delete function returned ${deleted.status}`,
  );
  assert.equal(deleted.body.deleted, true);
  assert.equal(
    ok(
      await admin.from("budgets").select("id").eq("user_id", a.id),
      "Verify cascade",
    ).length,
    0,
  );
  assert.equal(
    ok(await admin.storage.from("avatars").list(a.id), "Verify avatar cleanup")
      .length,
    0,
  );
  console.log(
    "PASS live function authentication, role denial, account deletion and cleanup",
  );
} finally {
  for (const u of users) {
    await admin.storage
      .from("avatars")
      .remove([`${u.id}/integration.png`, `${u.id}/forbidden.png`]);
    const result = await admin.auth.admin.deleteUser(u.id);
    if (result.error && result.error.code !== "user_not_found")
      console.error("Disposable user cleanup needs attention:", u.id);
  }
  for (const id of workshops)
    ok(
      await admin.from("workshops").delete().eq("id", id),
      "Test workshop cleanup",
    );
  for (const id of courses)
    ok(
      await admin.from("courses").delete().eq("id", id),
      "Test course cleanup",
    );
}
