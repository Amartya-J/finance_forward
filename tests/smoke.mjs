import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || "chrome",
  headless: true,
});
const failures = [];
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => failures.push(e.message));
  await page.goto(process.env.MOBILE_URL || "http://localhost:8081", {
    waitUntil: "networkidle",
    timeout: 60000,
  });
  await page
    .getByRole("button", { name: "Explore the demo", exact: true })
    .click();
  await expect(
    page.getByRole("tab", { name: "Home", exact: true }),
  ).toBeVisible();
  console.log("PASS participant demo loads");
  await page.getByRole("tab", { name: "Money", exact: true }).click();
  await page.getByLabel("Category", { exact: true }).fill("Test groceries");
  await page.getByLabel("Monthly amount", { exact: true }).fill("125.50");
  await page.getByRole("button", { name: "Add entry", exact: true }).click();
  await expect(page.getByText(/Test groceries ·/)).toBeVisible();
  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("tab", { name: "Money", exact: true }).click();
  await expect(page.getByText(/Test groceries ·/)).toBeVisible();
  console.log("PASS budget entry persists across reload");
  await page.getByRole("button", { name: "Savings", exact: true }).click();
  await page.getByLabel("Goal name", { exact: true }).fill("School supplies");
  await page.getByLabel("Target amount", { exact: true }).fill("250");
  await page.getByRole("button", { name: "Create goal", exact: true }).click();
  await expect(
    page.getByText("School supplies", { exact: true }),
  ).toBeVisible();
  console.log("PASS savings goal creation");
  await page.getByRole("tab", { name: "Events", exact: true }).click();
  await page
    .getByRole("button", { name: "Save my free spot", exact: true })
    .first()
    .click();
  await expect(page.getByText(/You’re registered/)).toBeVisible();
  await page
    .getByRole("button", { name: "Cancel RSVP", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: "Cancel RSVP", exact: true }),
  ).toHaveCount(0);
  console.log("PASS free RSVP and cancellation");
  await page.getByRole("tab", { name: "Learn", exact: true }).click();
  await page
    .getByRole("button", { name: "Explore", exact: true })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Complete lesson", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Complete lesson", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Take-home pay", exact: true })
    .click();
  await page
    .getByRole("button", {
      name: "Every month and when life changes",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: "Check answers", exact: true })
    .click();
  await expect(page.getByText(/You did it! Course complete/)).toBeVisible();
  console.log("PASS lesson progression and quiz completion");
  await page.getByRole("tab", { name: "Together", exact: true }).click();
  await page
    .getByLabel("A question or a small win", { exact: true })
    .fill("Our browser test win");
  await page
    .getByLabel("Share with the community", { exact: true })
    .fill("We saved our first budget today.");
  await page.getByRole("button", { name: "Share post", exact: true }).click();
  await expect(
    page.getByText("Our browser test win", { exact: true }),
  ).toBeVisible();
  console.log("PASS community post");
  await page.getByRole("button", { name: "Block author", exact: true }).click();
  await expect(
    page.getByText("Small steps count / Cada paso cuenta", { exact: true }),
  ).toHaveCount(0);
  await page.getByRole("tab", { name: "More", exact: true }).click();
  await page
    .getByRole("button", { name: /Your profile & preferences/ })
    .click();
  await page
    .getByRole("button", { name: "Unblock account 1", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Unblock account 1", exact: true }),
  ).toHaveCount(0);
  console.log("PASS community block and unblock controls");
  await page.getByRole("button", { name: "Español", exact: true }).click();
  await expect(
    page.getByRole("tab", { name: "Inicio", exact: true }),
  ).toBeVisible();
  await page.reload({ waitUntil: "networkidle" });
  await expect(
    page.getByRole("tab", { name: "Inicio", exact: true }),
  ).toBeVisible();
  console.log("PASS Spanish preference persistence");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth + 1,
  );
  expect(overflow).toBe(false);
  await page.screenshot({
    path: join(tmpdir(), "ff-mobile-verified.png"),
    fullPage: true,
    animations: "disabled",
  });
  console.log("PASS participant phone layout");
  await context.close();
  const ambassadorContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const ambassador = await ambassadorContext.newPage();
  ambassador.on("pageerror", (e) => failures.push(e.message));
  await ambassador.goto(process.env.MOBILE_URL || "http://localhost:8081", {
    waitUntil: "networkidle",
  });
  await ambassador
    .getByRole("button", { name: "Explore ambassador demo", exact: true })
    .click();
  await ambassador.getByRole("tab", { name: "More", exact: true }).click();
  await ambassador.getByRole("button", { name: /Ambassador portal/ }).click();
  await ambassador
    .getByRole("button", { name: "Start training", exact: true })
    .click();
  await ambassador
    .getByRole("button", { name: "Complete lesson", exact: true })
    .click();
  await ambassador
    .getByRole("button", { name: "Complete course", exact: true })
    .click();
  await expect(
    ambassador.getByText(/You did it! Course complete/),
  ).toBeVisible();
  await ambassador.getByRole("tab", { name: "More", exact: true }).click();
  await ambassador.getByRole("button", { name: /Ambassador portal/ }).click();
  await expect(ambassador.getByText(/1 certifications/)).toBeVisible();
  console.log("PASS ambassador training without quiz and certificate");
  await ambassadorContext.close();
  const adminContext = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const admin = await adminContext.newPage();
  admin.on("pageerror", (e) => failures.push(e.message));
  await admin.goto(process.env.ADMIN_URL || "http://localhost:3000", {
    waitUntil: "networkidle",
  });
  await expect(
    admin.getByRole("heading", { name: "Making progress, together." }),
  ).toBeVisible();
  await admin
    .getByRole("button", { name: "+ Create workshop", exact: true })
    .click();
  await admin
    .getByLabel("title", { exact: true })
    .fill("Browser test workshop");
  await admin.getByLabel("city", { exact: true }).selectOption("Austin");
  await admin.getByLabel("date", { exact: true }).fill("2027-01-20T10:00");
  await admin
    .getByLabel("location", { exact: true })
    .fill("Demo community room");
  await admin
    .getByLabel("description", { exact: true })
    .fill("A free test workshop.");
  await admin
    .getByRole("button", { name: "Save changes", exact: true })
    .click();
  await admin.getByRole("button", { name: "Workshops", exact: true }).click();
  await expect(
    admin.getByText("Browser test workshop", { exact: true }),
  ).toBeVisible();
  await admin.reload({ waitUntil: "networkidle" });
  await expect(
    admin.getByText("Browser test workshop", { exact: true }),
  ).toBeVisible();
  await admin
    .getByRole("button", { name: "Delete Browser test workshop", exact: true })
    .click();
  await admin
    .getByRole("button", { name: "Delete record", exact: true })
    .click();
  await expect(
    admin.getByText("Browser test workshop", { exact: true }),
  ).toHaveCount(0);
  console.log("PASS admin create/persist/delete workshop");
  await admin.getByRole("button", { name: "People", exact: true }).click();
  await admin
    .getByRole("textbox", { name: "Search People", exact: true })
    .fill("no matching member");
  await expect(admin.getByText(/No matching records yet/)).toBeVisible();
  console.log("PASS admin search empty state");
  await admin
    .getByRole("button", { name: "Content library", exact: true })
    .click();
  await admin.getByRole("button", { name: "courses", exact: true }).click();
  await admin
    .getByRole("button", { name: "+ Add content", exact: true })
    .click();
  await admin
    .getByLabel("title", { exact: true })
    .fill("Test course authoring");
  await admin.getByLabel("topic", { exact: true }).fill("budgeting");
  await admin
    .getByRole("button", { name: "+ Add lesson", exact: true })
    .click();
  await admin
    .getByLabel("Lesson title", { exact: true })
    .fill("Plan your month");
  await admin
    .getByLabel("Lesson text", { exact: true })
    .fill("List your income and planned expenses.");
  await admin
    .getByRole("button", { name: "+ Add question", exact: true })
    .click();
  await admin
    .getByLabel("Question", { exact: true })
    .fill("What belongs in a budget?");
  await admin
    .getByRole("textbox", { name: "Question 1 answer 1", exact: true })
    .fill("Income and expenses");
  await admin
    .getByRole("textbox", { name: "Question 1 answer 2", exact: true })
    .fill("Only income");
  await admin.getByLabel("published", { exact: true }).check();
  await admin
    .getByRole("button", { name: "Save changes", exact: true })
    .click();
  await expect(
    admin
      .locator(".management")
      .getByText("Test course authoring", { exact: true }),
  ).toBeVisible();
  await admin
    .getByRole("button", { name: "Delete Test course authoring", exact: true })
    .click();
  await admin
    .getByRole("button", { name: "Delete record", exact: true })
    .click();
  console.log("PASS admin lesson and quiz authoring");
  await admin.getByRole("button", { name: /^Moderation/ }).click();
  const flagged = admin
    .getByRole("row")
    .filter({ hasText: "Investment opportunity" });
  await flagged.getByRole("button", { name: "Hide", exact: true }).click();
  await expect(flagged.getByText("Hidden", { exact: true })).toBeVisible();
  console.log("PASS moderation hides a flagged post");
  const unauthorized = await adminContext.request.get(
    (process.env.ADMIN_URL || "http://localhost:3000") + "/api/admin",
  );
  expect(unauthorized.status()).toBe(401);
  console.log("PASS admin API denies unauthenticated requests");
  await admin.getByRole("button", { name: "Overview", exact: true }).click();
  await admin.screenshot({
    path: join(tmpdir(), "ff-admin-verified.png"),
    fullPage: true,
    animations: "disabled",
  });
  await admin.setViewportSize({ width: 390, height: 844 });
  await expect(
    admin.getByRole("button", { name: "Open navigation", exact: true }),
  ).toBeVisible();
  await admin
    .getByRole("button", { name: "Open navigation", exact: true })
    .click();
  await admin.getByRole("button", { name: "Workshops", exact: true }).click();
  expect(
    await admin.evaluate(
      () => document.documentElement.scrollWidth > innerWidth + 1,
    ),
  ).toBe(false);
  await admin.screenshot({
    path: join(tmpdir(), "ff-admin-phone.png"),
    fullPage: true,
  });
  console.log("PASS admin phone navigation and overflow");
  await admin.goto(
    (process.env.ADMIN_URL || "http://localhost:3000") + "/privacy",
  );
  await expect(admin.getByText(/Finance Forward privacy policy/)).toBeVisible();
  console.log("PASS public privacy page");
  expect(failures).toEqual([]);
  console.log("PASS no browser runtime errors");
  await adminContext.close();
} finally {
  await browser.close();
}
