import { expect, test, type Page } from "@playwright/test";
import { anon, OWNER, service } from "./setup";

const signIn = async (page: Page) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(OWNER.email);
  await page.getByLabel("Password").fill(OWNER.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
};
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8Dwn4EIAAAyCQH/Sq3p4wAAAABJRU5ErkJggg==", "base64");
const pdf = Buffer.from("%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>");
const stamp = () => String(Date.now()).slice(-7);

test("14K is gone everywhere and the four purities are explained", async ({ request }) => {
  const seen = new Set(["/", "/shop?page=4"]), queue = [...seen], bad: string[] = [];
  while (queue.length) await Promise.all(queue.splice(0, 8).map(async (url) => {
    const r = await request.get(url);
    if (!(r.headers()["content-type"] ?? "").includes("html")) return;
    const html = await r.text();
    if (/\b14\s?-?(k|kt|ct|karat|carat)\b|\b585\b/i.test(html.replace(/<script[\s\S]*?<\/script>|<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, " "))) bad.push(url);
    for (const [, h] of html.matchAll(/<a[^>]+href="(\/[^"#?]*)/g)) if (!seen.has(h) && !h.startsWith("/admin") && !/\/(edit|test-[a-z-]+)-\d+/.test(h)) { seen.add(h); queue.push(h); }
  }));
  expect(seen.size).toBeGreaterThan(45);
  expect(bad).toEqual([]);
  const faq = await (await request.get("/faq")).text();
  for (const x of ["750 is 18K", "875 is 21K", "916 is 22K", "999 is 24K"]) expect(faq).toContain(x);
});

test("owner's policies are shown where they matter, and before paying", async ({ page }) => {
  const final = "Once payment has been made, an order cannot be changed or cancelled", day = "within 24 hours of receiving", ours = "attributable to UMMIGOLD";
  const has = async (url: string, ...texts: string[]) => { await page.goto(url); for (const t of texts) await expect(page.locator("main, body").first(), `${url}: ${t}`).toContainText(t); };
  await has("/policies/returns", final, day, ours, "changed your mind");
  await has("/policies/terms", final, day);
  await has("/policies/shipping", day);
  await has("/faq", final, day, ours);
  await has("/contact?subject=Faulty%20item", day);
  await expect(page.getByLabel(/Subject/)).toHaveValue("Faulty item");
  await page.goto("/products/dew-drops");
  await expect(page.locator("#buy, section").getByText(day).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "report a faulty item", exact: true })).toBeVisible();
  await page.locator("#buy").getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("dialog", { name: "Your cart" })).toContainText("Paid orders cannot be changed or cancelled.");
  await page.goto("/cart");
  await expect(page.locator("main").getByText(final)).toBeVisible();
  await expect(page.locator("main").getByText(day)).toBeVisible();
  await page.goto("/checkout");
  const box = page.getByRole("region", { name: "Before you pay" });
  await expect(box).toContainText(final);
  await expect(box).toContainText(ours);
  // the notice is read before the button is reached
  expect((await box.boundingBox())!.y).toBeLessThan((await page.getByRole("button", { name: /Place order/ }).boundingBox())!.y);
});

test("a paid order says it is final, offers no cancel button and keeps a way to get help", async ({ page }) => {
  const db = service(), number = `UG-9${stamp()}`;
  const { data: o, error } = await db.from("orders").insert({ number, email: "paid@example.com", phone: "0", full_name: "Paid Person", address: { line1: "1 St", city: "Lagos", country: "NG" }, shipping_method: "Standard", subtotal: 1000, total: 1000, currency: "USD", payment_status: "paid", payment_provider: "stripe" } as never).select().single();
  expect(error).toBeNull();
  await page.goto(`/order/${number}?key=${(o as unknown as { access_token: string }).access_token}`);
  await expect(page.getByText("can no longer be changed or cancelled")).toBeVisible();
  await expect(page.getByText("within 24 hours of receiving")).toBeVisible();
  await expect(page.getByRole("button", { name: /cancel/i })).toHaveCount(0);
  await expect(page.locator("main").getByRole("link", { name: "Report a faulty item" })).toBeVisible();
  await db.from("orders").delete().eq("number", number);
});

test("ring sizing guide: placeholder, then the owner's PDF, then an image", async ({ page }) => {
  test.slow();
  const db = service(), open = async () => { await page.goto("/products/hearth-band"); await page.getByRole("button", { name: "Find your ring size" }).click(); return page.getByRole("dialog", { name: "Find your ring size" }); };
  let sheet = await open();
  await expect(sheet.getByText("Available soon")).toBeVisible();
  expect(await sheet.innerText()).not.toMatch(/\d+(\.\d+)?\s?mm/); // no invented measurements
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await page.goto("/products/everyday-hoops");
  await expect(page.getByRole("button", { name: "Find your ring size" })).toHaveCount(0);
  await signIn(page);
  for (const [name, mimeType, buffer] of [["guide.pdf", "application/pdf", pdf], ["guide.png", "image/png", png]] as const) {
    await page.goto("/admin/content/ring_guide");
    await page.locator("input[type=file]").setInputFiles({ name, mimeType, buffer });
    await expect(page.getByText("Replace image or PDF")).toBeVisible();
    if (name.endsWith("png")) await expect(page.getByRole("link", { name: "Open PDF" })).toHaveCount(0);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("The shop now shows this version.")).toBeVisible();
    sheet = await open();
    await expect(sheet.getByText("Available soon")).toHaveCount(0);
    if (name.endsWith("pdf")) {
      await expect(sheet.locator("iframe")).toBeVisible();
      const r = await page.request.get("/ring-size-guide");
      expect([r.status(), r.headers()["content-type"], r.headers()["x-frame-options"]]).toEqual([200, "application/pdf", "SAMEORIGIN"]);
    } else await expect(sheet.getByRole("img", { name: "Find your ring size" })).toBeVisible();
  }
  const { data } = await db.from("site_content").select("value").eq("key", "ring_guide").single();
  await db.storage.from("media").remove([(data!.value as { file: string }).file]);
  await page.goto("/admin/content/ring_guide");
  await page.getByRole("button", { name: "Remove" }).click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("The shop now shows this version.")).toBeVisible();
});

test("filters follow the department: purity for jewellery, never for bags", async ({ page }) => {
  const side = page.getByRole("complementary", { name: "Filters" });
  await page.goto("/collections/jewellery");
  const purity = side.getByRole("group", { name: "Gold purity" }), carat = side.getByRole("group", { name: "Diamond weight" });
  await expect(purity.getByLabel("18K")).toBeVisible();
  await expect(carat.getByLabel("0.70 ct")).toBeVisible();
  await expect(purity.getByText("ct")).toHaveCount(0);
  await purity.getByLabel("22K").check();
  await expect(page.locator("article")).toHaveCount(1);
  await expect(page.locator("article")).toContainText("22K yellow gold");
  await purity.getByLabel("22K").uncheck();
  await carat.getByLabel("0.70 ct").check();
  await expect(page.locator("article h3")).toHaveText(["First Light Solitaire"]);
  for (const url of ["/collections/bags", "/collections/watches"]) {
    await page.goto(url);
    await expect(page.locator("article")).not.toHaveCount(0);
    await expect(page.getByText("Gold purity")).toHaveCount(0);
  }
  await page.goto("/shop");
  await side.getByLabel("Wristwatches").check();
  await expect(page.locator("article h3")).toHaveText(["Quarter Past"]);
  // carat and purity are separate facts on the product page, and watches show their own
  await page.goto("/products/first-light-solitaire");
  const fact = (k: string) => page.locator("dt", { hasText: new RegExp(`^${k}$`) }).locator("xpath=following-sibling::dd[1]");
  await expect(fact("Gold purity")).toContainText("18K");
  await expect(fact("Diamond weight")).toHaveText("0.70 ct");
  await page.goto("/products/quarter-past-watch");
  await expect(fact("Movement")).toHaveText("Automatic");
  await expect(fact("Case size")).toHaveText("36 mm");
  await expect(page.getByText("What the numbers mean")).toHaveCount(0);
});

test("owner adds a specification, a purity, a department, a category and a product, without a developer", async ({ page }) => {
  test.slow();
  const s = stamp(), db = service();
  await signIn(page);
  const save = async (what: string) => { await page.getByRole("button", { name: `Save ${what}` }).click(); await expect(page.getByText("Saved.", { exact: true })).toBeVisible(); };
  await page.goto("/admin/manage/specifications/new");
  await page.getByLabel("Name", { exact: true }).fill(`Lens ${s}`);
  await page.getByLabel("Kind").selectOption("choice");
  await page.getByLabel("Choices").fill("Green\nBrown");
  await page.getByLabel("Customers can filter by it").check();
  await page.getByLabel("Show it at the top of the product page").check();
  await save("specification");
  await page.goto("/admin/manage/purities/new");
  await page.getByLabel("Purity", { exact: true }).fill("fourteen");
  await page.getByLabel("Hallmark number").fill("833");
  await page.getByRole("button", { name: "Save gold purity" }).click();
  await expect(page.getByText("Use a number and K, such as 18K.")).toBeVisible();
  await page.getByLabel("Purity", { exact: true }).fill("20k");
  await save("gold purity");
  await page.goto("/admin/manage/categories/new");
  await page.getByLabel("Name", { exact: true }).fill(`Test Eyewear ${s}`);
  await page.getByLabel(`Lens ${s}`).check();
  await page.getByLabel("Material", { exact: true }).check();
  await save("category");
  await page.goto("/admin/manage/categories/new");
  await page.getByLabel("Name", { exact: true }).fill(`Test Sunglasses ${s}`);
  await page.getByLabel("Inside").selectOption({ label: `Test Eyewear ${s}` });
  await expect(page.getByLabel(`Lens ${s}`)).toHaveCount(0); // only a main category chooses specifications
  await save("category");
  await page.goto(`/collections/test-eyewear-${s}`);
  await expect(page.getByRole("heading", { name: /on their way/ })).toBeVisible();

  await page.goto("/admin/products/new");
  await page.getByLabel("Name", { exact: true }).fill(`Test Shades ${s}`);
  await page.getByLabel("Price", { exact: true }).fill("300");
  await page.getByLabel("Gold purity", { exact: true }).selectOption("20K");
  await page.getByLabel("Rings", { exact: true }).check();
  await page.getByLabel("Kind of product").selectOption({ label: `Test Eyewear ${s}` });
  await expect(page.getByLabel(/Gold purity|Diamond weight/)).toHaveCount(0);
  await page.getByLabel(`Lens ${s}`).selectOption("Green");
  await page.getByLabel("Material", { exact: true }).fill("Acetate");
  await page.getByLabel(`Test Sunglasses ${s}`).check();
  await page.getByLabel("Stock, option 1").fill("2");
  await page.getByLabel("Visibility").selectOption("active");
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByRole("heading", { level: 1, name: `Test Shades ${s}` })).toBeVisible();
  const { data: p } = await db.from("product_cards").select("purities, collection_slugs, attributes").eq("slug", `test-shades-${s}`).single();
  expect(p!.purities).toEqual([]); // nothing left over from jewellery
  expect(p!.collection_slugs).not.toContain("rings");
  expect(p!.collection_slugs).toContain(`test-eyewear-${s}`); // counted in the main category too
  await page.goto(`/collections/test-eyewear-${s}`);
  await expect(page.locator("article")).toContainText("Acetate");
  await page.goto(`/products/test-shades-${s}`);
  await expect(page.locator("dt", { hasText: `Lens ${s}` })).toBeVisible();
  await page.goto("/shop");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Shop", exact: true }).hover();
  await expect(page.getByRole("link", { name: `Test Eyewear ${s}` }).first()).toBeVisible();

  // a category in use is protected, and says why
  page.on("dialog", (d) => d.accept());
  await page.goto("/admin/manage/categories");
  await page.getByRole("link", { name: `Test Eyewear ${s}` }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("This is still in use.")).toBeVisible();
  await page.goto("/admin/manage/specifications");
  await page.getByRole("link", { name: "Diamond weight" }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("This specification is built in")).toBeVisible();
  await page.goto(`/admin/products?q=test-shades`);
  await db.from("products").delete().eq("slug", `test-shades-${s}`);
  await db.from("collections").delete().eq("slug", `test-sunglasses-${s}`);
  await page.goto("/admin/manage/categories");
  await page.getByRole("link", { name: `Test Eyewear ${s}` }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Deleted.")).toBeVisible();
  await db.from("spec_fields").delete().eq("label", `Lens ${s}`);
  await db.from("gold_purities").delete().eq("code", "20K");
});

test("one piece sold in several purities, with diamonds, all the way to the cart", async ({ page }) => {
  test.slow();
  const s = stamp(), db = service();
  await signIn(page);
  await page.goto("/admin/products/new");
  expect(await page.getByLabel("Gold purity", { exact: true }).locator("option").allInnerTexts()).toEqual(expect.arrayContaining(["18K (750)", "21K (875)", "22K (916)", "24K (999)"]));
  await page.getByLabel("Name", { exact: true }).fill(`Test Halo ${s}`);
  await page.getByLabel("Price", { exact: true }).fill("2000");
  await page.getByLabel("Gold purity", { exact: true }).selectOption("18K");
  await page.getByLabel("Material", { exact: true }).fill("Yellow gold");
  await page.getByLabel("Diamond weight (ct)").fill("0.5");
  await page.getByLabel("Rings", { exact: true }).check();
  await page.getByLabel("Stock, option 1").fill("3");
  await page.getByRole("button", { name: "Add option" }).click();
  await page.getByLabel("Gold purity, option 2").selectOption("22K");
  await page.getByLabel("Price, option 2").fill("2600");
  await page.getByLabel("Stock, option 2").fill("3");
  await page.getByLabel("Visibility").selectOption("active");
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByRole("heading", { level: 1, name: `Test Halo ${s}` })).toBeVisible();
  await page.goto(`/products/test-halo-${s}`);
  await expect(page.locator("dt", { hasText: "Diamond weight" }).locator("xpath=following-sibling::dd[1]")).toHaveText("0.50 ct");
  await expect(page.getByText("22K gold is stamped 916")).toBeAttached();
  await page.locator("#buy").getByText("22K", { exact: false }).first().click();
  await expect(page.locator("#buy").getByText("$2,600")).toBeVisible();
  await page.locator("#buy").getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("dialog", { name: "Your cart" })).toContainText("22K");
  await db.from("products").delete().eq("slug", `test-halo-${s}`);
});

test("blog: draft, preview, publish, read, share, unpublish, delete", async ({ page, browser }) => {
  test.slow();
  const s = stamp(), title = `Test Letter ${s}`, slug = `test-letter-${s}`;
  const reader = await (await browser.newContext()).newPage();
  const status = async () => (await reader.request.get(`/blog/${slug}`)).status();
  await signIn(page);
  await page.goto("/admin/manage/topics/new");
  await page.getByLabel("Name", { exact: true }).fill(`Test Care ${s}`);
  await page.getByRole("button", { name: "Save article category" }).click();
  await expect(page.getByText("Saved.", { exact: true })).toBeVisible();
  await page.goto("/admin/blog/new");
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Enter a title.")).toBeVisible();
  await page.getByLabel("Title", { exact: true }).fill(title);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Write the article before publishing it.")).toBeVisible();
  await page.getByLabel("Excerpt").fill("A short letter.");
  const body = page.getByLabel("Article", { exact: true });
  await body.fill("First paragraph.\n\n");
  await page.getByRole("button", { name: "Heading", exact: true }).click();
  await expect(body).toHaveValue("First paragraph.\n\n## Heading");
  await body.press("End");
  await body.pressSequentially("\n\nSecond with ");
  await page.getByRole("button", { name: "Bold" }).click();
  await page.locator("#b-pictures").setInputFiles({ name: "in.png", mimeType: "image/png", buffer: png });
  await expect(body).toHaveValue(/!\[Describe this picture\]\(blog\/.+\.png\)/);
  await page.locator("input[type=file]").last().setInputFiles({ name: "lead.png", mimeType: "image/png", buffer: png });
  await expect(page.getByLabel("Describe the image")).toBeVisible();
  await page.getByLabel("Describe the image").fill("Lead picture");
  await page.getByLabel("Author").fill("Ummi");
  await page.getByLabel("Category", { exact: true }).selectOption({ label: `Test Care ${s}` });
  await page.getByLabel("SEO title").fill(`Seo ${s}`);
  await page.getByLabel("SEO description").fill("Seo words");
  await page.getByRole("button", { name: "Preview" }).click();
  const preview = page.getByRole("dialog", { name: "Article preview" });
  await expect(preview.getByRole("heading", { name: title })).toBeVisible();
  await expect(preview.locator("strong")).toHaveText("bold text");
  await page.getByRole("button", { name: "Close preview" }).click();
  await page.getByRole("button", { name: "Save draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();
  await expect(page).toHaveURL(/admin\/blog\/[0-9a-f-]{36}/);
  expect(await status()).toBe(404);
  expect((await anon().from("blog_posts").select("id").eq("slug", slug)).data).toEqual([]); // not even through the API
  await page.reload();
  await expect(page.getByLabel("Title", { exact: true })).toHaveValue(title);
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Published. It is on the blog now.")).toBeVisible();

  await reader.goto("/blog");
  await reader.getByRole("link", { name: title }).click();
  await expect(reader.getByRole("heading", { level: 1, name: title })).toBeVisible();
  await expect(reader).toHaveTitle(`Seo ${s} | UMMIGOLD JEWELRY`);
  await expect(reader.locator("meta[name=description]")).toHaveAttribute("content", "Seo words");
  await expect(reader.getByText("By Ummi")).toBeVisible();
  await expect(reader.getByRole("article").getByText(`Test Care ${s}`)).toBeVisible();
  await expect(reader.getByRole("link", { name: "Share on WhatsApp" })).toHaveAttribute("href", new RegExp(slug));
  expect(await (await reader.request.get("/sitemap.xml")).text()).toContain(slug);
  await reader.goto(`/blog?category=test-care-${s}`);
  await expect(reader.getByRole("article")).toHaveCount(1);

  await page.getByLabel("Title", { exact: true }).fill(`${title} again`);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Published. It is on the blog now.")).toBeVisible();
  await reader.goto(`/blog/${slug}`);
  await expect(reader.getByRole("heading", { level: 1, name: `${title} again` })).toBeVisible();
  // a future date holds it back
  await page.getByLabel("Publication date (UTC)").fill("2099-01-01T09:00");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Scheduled.")).toBeVisible();
  expect(await status()).toBe(404);
  await page.getByRole("button", { name: "Unpublish and keep as a draft" }).click();
  await expect(page.getByText("Draft saved.")).toBeVisible();
  expect(await status()).toBe(404);
  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete article" }).click();
  await expect(page.getByText("Deleted.")).toBeVisible();
  const db = service();
  await db.from("blog_categories").delete().eq("slug", `test-care-${s}`);
  const { data: files } = await db.storage.from("media").list("blog");
  if (files?.length) await db.storage.from("media").remove(files.map((f) => `blog/${f.name}`));
});

test("policy text is edited in the dashboard; visitors cannot write anything new", async ({ page }) => {
  const db = service(), { data: before } = await db.from("pages").select("*").eq("slug", "returns").single(), s = stamp();
  await signIn(page);
  await page.goto("/admin/pages/returns");
  await page.getByLabel("Introduction").fill(`Intro ${s}`);
  await page.getByRole("button", { name: "Save and mark as reviewed" }).click();
  await expect(page.getByText("Saved and marked as reviewed.")).toBeVisible();
  await page.goto("/policies/returns");
  await expect(page.getByText(`Intro ${s}`)).toBeVisible();
  await page.goto("/admin/pages/returns");
  await page.getByLabel("Introduction").fill(before!.intro);
  await page.getByRole("button", { name: "Save and mark as reviewed" }).click();
  await expect(page.getByText("Saved and marked as reviewed.")).toBeVisible();
  const pub = anon();
  for (const [t, row] of [["gold_purities", { code: "14K", fineness: "585" }], ["spec_fields", { label: "x" }], ["blog_categories", { slug: "x", name: "x" }], ["blog_posts", { slug: "x", title: "x" }], ["collections", { slug: "x", name: "x" }]] as const)
    expect((await pub.from(t).insert(row as never)).error, t).toBeTruthy();
});
