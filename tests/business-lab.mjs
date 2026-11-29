import { chromium, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const url =
  process.env.MOBILE_URL || "http://localhost:8133/demo/?topic=business";
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL || "chrome",
  headless: true,
});
const errors = [];
const shots = "tmp/business-lab";
await mkdir(shots, { recursive: true });
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1100 },
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.install();
  await page.goto(url);
  await expect(
    page.getByRole("heading", { name: "The Little Lemon." }),
  ).toBeVisible();
  const open = page.getByRole("button", {
    name: "Open the stand →",
    exact: true,
  });
  await expect(open).toBeEnabled();
  await page
    .getByRole("button", { name: "Decrease Price per cup", exact: true })
    .click();
  await page
    .getByTestId("lemonade-scene")
    .screenshot({ path: `${shots}/desktop-scene.png` });
  await page.screenshot({ path: `${shots}/desktop-plan.png`, fullPage: true });
  await open.click();
  await expect(
    page.getByRole("heading", { name: "Keep it flowing." }),
  ).toBeVisible();
  await page.clock.runFor(10000);
  const serve = page.getByRole("button", {
    name: /Serve lemonade ·/,
    exact: false,
  });
  await expect(serve).toBeEnabled();
  await serve.click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("finance-forward-practice-v1"))
            .business.shift.sold,
      ),
    )
    .toBe(1);
  await page.getByRole("button", { name: "Pause day", exact: true }).click();
  const savedCash = await page.getByTestId("business-cash").innerText();
  const time = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("finance-forward-practice-v1")).business
        .shift.elapsed,
  );
  await page.clock.runFor(5000);
  await expect(
    page.getByRole("button", { name: "Resume day →", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Resume day →", exact: true }),
  ).toBeVisible();
  await expect(page.getByTestId("business-cash")).toHaveText(savedCash);
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("finance-forward-practice-v1"))
            .business.shift.elapsed,
      ),
    )
    .toBe(time);
  await page.getByRole("button", { name: "Resume day →", exact: true }).click();
  await page.screenshot({ path: `${shots}/desktop-live.png`, fullPage: true });
  for (let i = 0; i < 32; i++) {
    if (await page.getByTestId("day-profit").count()) break;
    if (await serve.isEnabled()) await serve.click();
    const mix = page.getByRole("button", {
      name: "Mix a fresh pitcher",
      exact: true,
    });
    if ((await mix.count()) && (await mix.isEnabled())) await mix.click();
    await page.clock.runFor(2000);
  }
  await expect(page.getByTestId("day-profit")).toBeVisible();
  await expect(
    page.getByText("Ingredients + marketing", { exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: `${shots}/desktop-report.png`,
    fullPage: true,
  });
  await page.getByRole("button", { name: "Plan day 2 →", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(open).toBeEnabled();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(390);
  await page.screenshot({ path: `${shots}/phone-plan.png`, fullPage: true });
  // Existing save, a different weather day, and both purchased upgrades.
  await page.evaluate(() => {
    const key = "finance-forward-practice-v1";
    const saved = JSON.parse(localStorage.getItem(key));
    saved.business.day = 5;
    saved.business.cash = 120;
    saved.business.upgrades = { cooler: true, sign: true };
    localStorage.setItem(key, JSON.stringify(saved));
    localStorage.setItem("finance-forward-language", "es");
    const demoKey = "finance-forward-demo-v1";
    const demo = JSON.parse(localStorage.getItem(demoKey));
    if (demo)
      localStorage.setItem(
        demoKey,
        JSON.stringify({ ...demo, language: "es" }),
      );
  });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "El Limoncito." }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Abrir el puesto →", exact: true }),
  ).toBeEnabled();
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(390);
  await page
    .getByTestId("lemonade-scene")
    .screenshot({ path: `${shots}/phone-rain.png` });
  await page
    .getByRole("button", { name: "Abrir el puesto →", exact: true })
    .click();
  await page.clock.runFor(32000);
  await expect(page.getByText(/Despejando ·/)).toBeVisible();
  await page.screenshot({
    path: `${shots}/phone-spanish-live.png`,
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Pausar el día", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Continuar el día →", exact: true }),
  ).toBeVisible();
  expect(errors).toEqual([]);
  console.log(
    "PASS: desktop and phone; plan, live customers, serving, pause, save/reload, settlement, next day, Spanish, rain clearing, upgrades, no overflow or runtime errors.",
  );
} finally {
  await browser.close();
}
