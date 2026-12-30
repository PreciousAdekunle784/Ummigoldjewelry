import { expect, test } from "@playwright/test";

test.describe("motion", () => {
  test("the opening plays once per visit and can be skipped", async ({ page }) => {
    await page.goto("/");
    const skip = page.getByRole("button", { name: "Skip intro" });
    await skip.click();
    await expect(skip).toBeHidden({ timeout: 1500 });
    await page.getByRole("link", { name: "Shop now" }).click();
    await expect(page).toHaveURL(/\/shop$/);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(skip).toBeHidden();
  });

  test("the opening also ends by itself", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Skip intro" })).toBeHidden({ timeout: 4000 });
    expect(await page.evaluate(() => document.documentElement.dataset.intro)).toBeUndefined();
  });

  test("people who ask for less motion get a still, complete page", async ({ browser }) => {
    const page = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
    const scripts: string[] = [];
    page.on("response", (r) => r.url().includes("/samples/ring/l") && scripts.push(r.url()));
    await page.goto("/");
    expect(await page.evaluate(() => document.documentElement.dataset.motion)).toBeUndefined();
    await expect(page.getByRole("button", { name: "Skip intro" })).toBeHidden();
    for (const name of ["The weight", "The edge", "The number"]) {
      const h = page.getByRole("heading", { name });
      await h.scrollIntoViewIfNeeded();
      await expect(h).toBeInViewport();
      expect(await h.evaluate((el) => getComputedStyle(el.parentElement!).opacity)).toBe("1");
    }
    expect(scripts).toEqual([]); // the turning sequence is never downloaded
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "About us" }).click();
    await expect(page).toHaveURL(/about$/);
  });

  test("without scripts nothing stays hidden", async ({ browser }) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "The number" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Skip intro" })).toBeHidden();
  });

  test("scenes are taken down between pages, and the curtain always lifts", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await page.waitForTimeout(2500);
    const nav = page.getByRole("navigation", { name: "Main" });
    for (const [name, url] of [["Collections", "/collections"], ["About us", "/about"], ["Home", "/"], ["Shop", "/shop"]]) {
      await page.evaluate(() => scrollTo({ top: document.body.scrollHeight / 3, behavior: "instant" }));
      await nav.getByRole("link", { name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`${url}$`));
      await expect(page.locator(".curtain")).toBeHidden();
      expect(await page.evaluate(() => scrollY)).toBeLessThan(5);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
    await page.goBack();
    await expect(page.getByRole("heading", { level: 1, name: /./ })).toBeVisible();
    await expect(page.locator(".curtain")).toBeHidden();
    expect(await page.locator(".pin-spacer").count()).toBe(0);
    expect(errors).toEqual([]);
  });

  test("dragging the new arrivals does not open a piece", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(2800);
    const rail = page.getByRole("list", { name: "Just arrived" });
    await rail.scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    const box = (await rail.boundingBox())!;
    await page.mouse.move(box.x + 700, box.y + 200);
    await page.mouse.down();
    await page.mouse.move(box.x + 300, box.y + 200, { steps: 10 });
    await page.mouse.up();
    expect(await rail.evaluate((el) => el.scrollLeft)).toBeGreaterThan(200);
    await page.waitForTimeout(700);
    await expect(page).toHaveURL(/\/$/);
  });

  test("add to cart from a card asks for a size only when there is one", async ({ page }) => {
    await page.goto("/shop");
    await page.waitForTimeout(600);
    const sized = page.locator("article", { hasText: "Hearth Band" });
    await sized.hover();
    await sized.getByRole("button", { name: "Add Hearth Band to cart" }).click();
    await expect(page.getByRole("dialog", { name: "Quick view" })).toBeVisible();
    await page.keyboard.press("Escape");
    const single = page.locator("article", { hasText: "Medal Pendant" });
    await single.hover();
    await single.getByRole("button", { name: "Add Medal Pendant to cart" }).click();
    await expect(page.getByRole("dialog").getByText("Medal Pendant").first()).toBeVisible();
  });

  for (const [url, width] of [["/", 1366], ["/", 390], ["/products/twine-ring", 390], ["/shop", 1366]] as const) {
    test(`nothing jumps: ${url} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.addInitScript(() => {
        (window as unknown as { cls: number }).cls = 0;
        new PerformanceObserver((l) => { for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) (window as unknown as { cls: number }).cls += e.value; }).observe({ type: "layout-shift", buffered: true });
      });
      await page.goto(url);
      await page.waitForTimeout(1500);
      for (let i = 1; i <= 24; i++) { await page.evaluate((n) => scrollTo({ top: (document.body.scrollHeight / 24) * n, behavior: "instant" }), i); await page.waitForTimeout(90); }
      expect(await page.evaluate(() => (window as unknown as { cls: number }).cls)).toBeLessThan(0.1);
    });
  }
});
