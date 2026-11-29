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
    assert.match(await page.title(), /Make room for what’s next/i);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      390,
    );
    assert(
      await page
        .locator(".hero-art img")
        .evaluate((img) => img.complete && img.naturalWidth > 0),
    );
    await page.getByRole("link", { name: /01 .*understand.*learn/i }).click();
    await page.getByRole("button", { name: "Start this activity" }).click();
    await page.getByRole("heading", { name: "The library" }).waitFor();
    assert(urls.some((url) => /reading-room\..*\.jpg/.test(url)));
    for (const book of require("../apps/mobile/src/features/learning/chapterBooks.json")) {
      await page
        .getByRole("textbox", { name: "Find a title" })
        .fill(book.title);
      await page.getByRole("button", { name: book.title, exact: true }).click();
      for (const sec of book.sections) {
        await page
          .getByRole("button", { name: sec.label, exact: true })
          .click();
        await page
          .getByRole("heading", { name: sec.title, exact: true })
          .waitFor();
      }
      const pdf = await page.request.get(
        base + "/books/chapter-" + book.number + ".pdf",
      );
      assert(pdf.ok());
      assert.equal((await pdf.body()).subarray(0, 4).toString(), "%PDF");
      await page.getByRole("button", { name: /Learning library/ }).click();
    }
    await page.getByRole("button", { name: "Next shelf" }).click();
    await page
      .getByRole("textbox", { name: "Find a title" })
      .fill("The Last Lemon");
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
      "PASS: mobile public home → fresh demo → library → fiction → complete quiz; illustrated shelves and title search work.",
    );
    for (const [topic, expected] of [
      ["budget", /Left to allocate/i],
      ["invest", /Portfolio value/i],
      ["business", /Open the stand/i],
    ]) {
      await page.goto(base + "/demo/?topic=" + topic);
      await page.getByText(expected).first().waitFor();
      if (topic === "invest") {
        const help = page.getByRole("button", { name: "How to paper trade" });
        await help.click();
        assert.equal(
          await page
            .getByRole("button", { name: "Read the stock field guide" })
            .count(),
          0,
        );
        await help.click();
        await page
          .getByRole("button", { name: "Read the stock field guide" })
          .click();
        await page
          .getByRole("heading", { name: "Stocks, Funds & Your First Trade" })
          .waitFor();
        for (const label of [
          "Ownership",
          "Styles",
          "Sectors",
          "Funds",
          "Practice",
        ])
          await page.getByRole("button", { name: label, exact: true }).click();
        await page.getByRole("button", { name: /Learning library/ }).click();
        await page
          .getByRole("textbox", { name: "Find a title" })
          .fill("Stocks, Funds");
        await page
          .getByRole("button", { name: "Stocks, Funds & Your First Trade" })
          .click();
        await page.getByRole("button", { name: "Open investing lab" }).click();
        for (const ticker of ["LUMA", "IRON", "GRID", "PTRY", "ROAM", "HRBP"])
          await page.getByRole("button", { name: ticker, exact: true }).click();
        await page.getByRole("button", { name: "Review order" }).click();
        await page.getByRole("button", { name: "Confirm paper order" }).click();
        await page.getByText(/Bought 1 HRBP/).waitFor();
        await page.getByRole("button", { name: "Sell", exact: true }).click();
        await page.getByRole("button", { name: "Review order" }).click();
        await page.getByRole("button", { name: "Confirm paper order" }).click();
        await page.getByRole("button", { name: "BRPT", exact: true }).click();
        await page.getByRole("button", { name: "Buy", exact: true }).click();
        const qty = page.getByRole("textbox", { name: "Shares", exact: true });
        await qty.fill("999");
        assert(
          await page.getByRole("button", { name: "Review order" }).isDisabled(),
        );
        await qty.fill("2");
        await page.getByRole("button", { name: "Review order" }).click();
        await page.getByRole("button", { name: "Confirm paper order" }).click();
        await page.getByText(/Bought 2 BRPT/).waitFor();
        await page.reload();
        await page.getByText(/Bought 2 BRPT/).waitFor();
        await page.getByRole("button", { name: "30D" }).click();
        await page.getByRole("button", { name: /Advance market day/ }).click();
        await page.getByRole("button", { name: "Sell", exact: true }).click();
        await qty.fill("3");
        assert(
          await page.getByRole("button", { name: "Review order" }).isDisabled(),
        );
        await qty.fill("2");
        await page.getByRole("button", { name: "Review order" }).click();
        await page.getByRole("button", { name: "Confirm paper order" }).click();
        await page.getByText(/Sold 2 BRPT/).waitFor();
        await page.getByText("No positions yet.").waitFor();
      }
      if (topic === "budget") {
        await page.getByRole("tab", { name: "Home", exact: true }).click();
        await page.getByRole("heading", { name: /Monthly budget/i }).waitFor();
        await page.getByRole("button", { name: /Open monthly budget/ }).click();
        for (const width of [1280, 390]) {
          await page.setViewportSize({ width, height: 844 });
          await page.getByRole("heading", { name: "Cash flow" }).waitFor();
          assert.equal(
            await page.evaluate(() => document.documentElement.scrollWidth),
            width,
          );
        }
        await page
          .getByRole("button", { name: "Update spending: Groceries" })
          .click();
        await page
          .getByRole("textbox", { name: "Total spent this month" })
          .fill("445");
        await page.getByRole("button", { name: "Save spending" }).click();
        await page.getByText("Over by $25.00", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("Over by $25.00", { exact: true }).waitFor();
        await page
          .getByRole("button", { name: "Edit budget: Groceries" })
          .click();
        await page.getByRole("textbox", { name: "Monthly amount" }).fill("450");
        await page.getByRole("button", { name: "Save entry" }).click();
        await page.getByText("Left: $5.00", { exact: true }).waitFor();
        const cat = page.getByRole("button", { name: /^Filter by / }).first();
        await cat.click();
        await page.getByRole("button", { name: /Clear category:/ }).click();
        await page
          .getByRole("textbox", { name: "Search ledger" })
          .fill("not-a-category");
        await page.getByText("No entries in this view.").waitFor();
        await page.getByRole("textbox", { name: "Search ledger" }).fill("");
        await page.getByRole("button", { name: "Next month" }).click();
        await page
          .getByRole("button", { name: "Add entry", exact: true })
          .click();
        await page
          .getByRole("textbox", { name: "Category", exact: true })
          .fill("Future rent");
        await page.getByRole("textbox", { name: "Monthly amount" }).fill("800");
        await page.getByRole("button", { name: "Save entry" }).click();
        await page.getByRole("heading", { name: "Over budget" }).waitFor();
        await page
          .getByRole("button", { name: "This month", exact: true })
          .click();
        assert.equal(
          await page.getByRole("button", { name: "Edit Future rent" }).count(),
          0,
        );
        await page.getByRole("button", { name: "Next month" }).click();
        await page.getByRole("button", { name: "Edit Future rent" }).click();
        await page.getByRole("button", { name: "Remove entry" }).click();
        await page.getByRole("button", { name: "Confirm removal" }).click();
        await page
          .getByRole("button", { name: "Edit Future rent" })
          .waitFor({ state: "detached" });
        await page
          .getByRole("button", { name: "This month", exact: true })
          .click();
        const balance = page
          .getByRole("heading", { name: "Left to allocate" })
          .locator("..");
        const original = await balance.innerText();
        await page
          .getByRole("button", { name: "Add entry", exact: true })
          .click();
        await page
          .getByRole("textbox", { name: "Category", exact: true })
          .fill("Transit pass");
        await page.getByRole("textbox", { name: "Monthly amount" }).fill("45");
        await page.getByRole("button", { name: "Save entry" }).click();
        await page.getByRole("button", { name: "Edit Transit pass" }).click();
        await page.getByRole("textbox", { name: "Monthly amount" }).fill("55");
        await page.getByRole("button", { name: "Save entry" }).click();
        await page.reload();
        const row = page.getByRole("button", { name: "Edit Transit pass" });
        await row.waitFor();
        assert.match(await row.innerText(), /55/);
        assert.notEqual(await balance.innerText(), original);
        await row.click();
        await page.getByRole("button", { name: "Remove entry" }).click();
        await page.getByRole("button", { name: "Confirm removal" }).click();
        await row.waitFor({ state: "detached" });
        assert.equal(await balance.innerText(), original);
      }
    }
    await page.getByRole("button", { name: /Open the stand/ }).click();
    await page.getByRole("heading", { name: "Keep it flowing." }).waitFor();
    await page.getByRole("button", { name: "Pause day", exact: true }).click();
    await page.getByRole("tab", { name: "Community", exact: true }).click();
    await page.getByText(/Sample conversations are fictional/).waitFor();
    assert.equal(
      await page.getByRole("button", { name: "Upvote", exact: true }).count(),
      31,
    );
    const sampleVote = page
      .getByRole("button", { name: "Upvote", exact: true })
      .last();
    assert(Number((await sampleVote.innerText()).replace(/[^0-9]/g, "")) > 0);
    await page.getByRole("button", { name: "Budgeting", exact: true }).click();
    assert.equal(
      await page.getByRole("button", { name: "Upvote", exact: true }).count(),
      8,
    );
    await page
      .getByRole("button", { name: "Upvote", exact: true })
      .last()
      .click();
    await page.getByRole("button", { name: "Top", exact: true }).click();
    assert.equal(
      await page
        .getByRole("button", { name: "Remove upvote", exact: true })
        .count(),
      1,
    );
    await page
      .getByRole("button", { name: "Replies · 1", exact: true })
      .first()
      .click();
    await page
      .getByRole("textbox", { name: "Add a kind reply" })
      .fill("Thanks for the example.");
    await page.getByRole("button", { name: "Reply", exact: true }).click();
    await page.getByText("Thanks for the example.", { exact: true }).waitFor();
    await page.getByRole("button", { name: /Create post/ }).click();
    await page
      .getByRole("textbox", { name: "A question or a small win" })
      .fill("My weekly plan");
    await page
      .getByRole("textbox", { name: "Share with the community" })
      .fill("Testing a grocery list.");
    await page.getByRole("button", { name: "Share post", exact: true }).click();
    await page.getByRole("heading", { name: "My weekly plan" }).waitFor();
    await page
      .getByRole("button", { name: "Post options: My weekly plan" })
      .click();
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await page
      .getByRole("heading", { name: "My weekly plan" })
      .waitFor({ state: "detached" });
    await page.getByRole("tab", { name: "More", exact: true }).click();
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    await page.getByRole("switch", { name: "Dark mode", exact: true }).click();
    await page.reload();
    await page.getByRole("tab", { name: "More", exact: true }).click();
    await page.getByRole("button", { name: "Settings", exact: true }).click();
    assert(
      await page
        .getByRole("switch", { name: "Dark mode", exact: true })
        .isChecked(),
    );
    await page.getByRole("switch", { name: "Dark mode", exact: true }).click();
    await page.getByRole("tab", { name: "More", exact: true }).click();
    const heading = page.getByRole("heading", { name: "Personalize your app" });
    const font = () =>
      heading.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    const initial = await font();
    await page.getByRole("button", { name: "Ocean", exact: true }).click();
    await page
      .getByRole("button", { name: "Extra large", exact: true })
      .click();
    await page.getByRole("switch", { name: "Roomier text spacing" }).click();
    await page.getByRole("switch", { name: "Reduce motion" }).click();
    await page.getByRole("button", { name: "Dark", exact: true }).click();
    assert((await font()) > initial);
    const fg = await heading.evaluate((e) => getComputedStyle(e).color);
    await page.reload();
    await page.getByRole("tab", { name: "More", exact: true }).click();
    await page
      .getByRole("button", { name: "Extra large", exact: true })
      .waitFor();
    assert((await font()) > initial);
    assert.equal(await heading.evaluate((e) => getComputedStyle(e).color), fg);
    await page.getByRole("button", { name: "Español", exact: true }).click();
    await page
      .getByRole("heading", { name: "Personaliza tu aplicación" })
      .waitFor();
    await page
      .getByRole("button", { name: "Restablecer apariencia", exact: true })
      .click();
    await page.getByRole("button", { name: "English", exact: true }).click();
    assert.equal(await font(), initial);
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
