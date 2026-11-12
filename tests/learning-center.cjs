const { chromium } = require("@playwright/test");
const assert = require("node:assert/strict");
(async () => {
  const base = process.env.FF_TEST_BASE || "http://127.0.0.1:8133";
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const urls = [];
    page.on("request", (req) => urls.push(req.url()));
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of ["/", "/about/"]) {
        const response = await page.goto(base + route);
        assert.equal(response.status(), 200);
        assert.equal(
          await page.evaluate(() => document.documentElement.scrollWidth),
          width,
        );
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(base);
    assert.match(await page.title(), /learning center/i);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      390,
    );
    const outside = urls.filter(
      (url) => new URL(url).origin !== new URL(base).origin,
    );
    assert.deepEqual(outside, []);
    await page
      .getByRole("link", { name: /Open the learning library/i })
      .click();
    await page.getByRole("button", { name: "Start this activity" }).click();
    await page.getByRole("heading", { name: "Lessons and readings" }).waitFor();
    assert(!urls.some((url) => /reading-room\..*\.jpg/.test(url)));
    await page
      .getByRole("button", { name: "The Last Lemon", exact: true })
      .click();
    await page.getByText(/After the market closed/).waitFor();
    await page.getByRole("button", { name: /Learning library/ }).click();
    await page.getByRole("button", { name: "Your money, your plan" }).click();
    await page.getByRole("button", { name: /Complete lesson/ }).click();
    await page.getByRole("button", { name: /Complete lesson/ }).click();
    await page
      .getByRole("button", { name: "Take-home pay", exact: true })
      .click();
    await page
      .getByRole("button", {
        name: "Every month and when life changes",
        exact: true,
      })
      .click();
    await page.getByRole("button", { name: "Check answers" }).click();
    await page
      .getByText(/Course complete|completed the course/i)
      .first()
      .waitFor();
    console.log(
      "PASS: mobile public home → fresh demo → library → fiction → complete quiz; no external homepage dependencies or initial gallery request.",
    );
    for (const [topic, expected] of [
      ["budget", /Income minus expenses/i],
      ["invest", /Build a practice portfolio/i],
      ["business", /Open the stand/i],
    ]) {
      await page.goto(base + "/demo/?topic=" + topic);
      await page.getByText(expected).first().waitFor();
    }
    await page.getByRole("button", { name: /Open the stand/ }).click();
    await page.getByText("Cups sold", { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log(
      "PASS: returning demo → budget, investing and business topic links → closing ledger; no JS exceptions.",
    );
    console.log(
      "App JS:",
      [...new Set(urls.filter((x) => /\/_expo\/.*\.js/.test(x)))].map((x) =>
        x.split("/").pop(),
      ),
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
