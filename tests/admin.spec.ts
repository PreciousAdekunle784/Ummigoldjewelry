import { expect, test, type Page } from "@playwright/test";
import { OWNER, service } from "./setup";

const signIn = async (page: Page) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(OWNER.email);
  await page.getByLabel("Password").fill(OWNER.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
};
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8Dwn4EIAAAyCQH/Sq3p4wAAAABJRU5ErkJggg==", "base64");

test("signed-out visitors are turned away from every dashboard page", async ({ page }) => {
  for (const p of ["", "/orders", "/products", "/products/new", "/blog", "/blog/new", "/customers", "/content/hero", "/manage/discounts", "/subscribers/export"]) {
    await page.goto(`/admin${p}`);
    await expect(page).toHaveURL(/admin\/login/);
  }
});

test("add, publish, edit and delete a product with images, options and collections", async ({ page }) => {
  test.slow();
  const name = `Test Pendant ${Date.now()}`, slug = name.toLowerCase().replace(/ /g, "-");
  await signIn(page);
  await page.goto("/admin/products/new");
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByText("Enter a price.")).toBeVisible();
  await page.getByLabel("Name", { exact: true }).fill(name);
  await page.getByLabel("One-line summary").fill("A test piece.");
  await page.getByLabel("Price", { exact: true }).fill("1250.50");
  await page.locator("#p-images").setInputFiles([{ name: "a.png", mimeType: "image/png", buffer: png }, { name: "b.png", mimeType: "image/png", buffer: png }]);
  await expect(page.getByRole("button", { name: "Remove image 2" })).toBeVisible();
  await page.getByLabel("Size, option 1").fill("45 cm");
  await page.getByLabel("Stock, option 1").fill("4");
  await page.getByRole("button", { name: "Add option" }).click();
  await page.getByLabel("Size, option 2").fill("50 cm");
  await page.getByLabel("Price, option 2").fill("1400");
  await page.getByLabel("Stock, option 2").fill("1");
  await page.getByRole("button", { name: "Add detail" }).click();
  await page.getByLabel("Detail 1 name").fill("Clasp");
  await page.getByLabel("Detail 1 value").fill("Lobster");
  await page.getByLabel(/^Necklaces/).check();
  await page.getByLabel("Bestseller").check();
  await page.getByLabel("Visibility").selectOption("active");
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

  await page.goto(`/products/${slug}`);
  await expect(page.getByText("From $1,250.50").first()).toBeVisible();
  await expect(page.getByText("Lobster")).toBeVisible();
  await page.locator("#buy").getByText("50 cm").click();
  await expect(page.locator("#buy").getByText("$1,400")).toBeVisible();
  await page.goto("/collections/necklaces?sort=newest");
  await expect(page.getByRole("link", { name })).toBeVisible();

  await page.goto(`/admin/products?q=${encodeURIComponent(name)}`);
  await page.getByRole("link", { name }).click();
  await expect(page.getByLabel("Stock, option 1")).toHaveValue("4");
  // a sale happens while the form is open: saving must not undo it
  const db = service();
  const { data: v } = await db.from("product_variants").select("id, products!inner(slug)").eq("products.slug", slug).eq("size", "45 cm").single();
  await db.from("product_variants").update({ stock: 3 }).eq("id", v!.id);
  await page.getByLabel("Price", { exact: true }).fill("990");
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByText("Product saved.")).toBeVisible();
  expect((await db.from("product_variants").select("stock").eq("id", v!.id).single()).data!.stock).toBe(3);
  await page.goto(`/products/${slug}`);
  await expect(page.getByText("From $990").first()).toBeVisible();

  await page.goto(`/admin/products?q=${encodeURIComponent(name)}`);
  await page.getByRole("link", { name }).click();
  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete product" }).click();
  await expect(page.getByText("Deleted.")).toBeVisible();
  expect((await page.request.get(`/products/${slug}`)).status()).toBe(404);
});

test("orders: find, record payment, send, deliver; sales figures follow; the customer can review", async ({ page, browser }) => {
  test.slow();
  const db = service(), email = `buyer-${Date.now()}@example.com`;
  const { data: u } = await db.auth.admin.createUser({ email, password: "buyer-buyer-1", email_confirm: true, user_metadata: { full_name: "Halima Musa" } });
  const { data: v } = await db.from("product_variants").select("id, products!inner(slug, price)").eq("products.slug", "medal-pendant").gt("stock", 0).limit(1).single();
  const { data: ship } = await db.from("shipping_methods").select("id").order("position").limit(1).single();
  const { data: c } = await db.from("carts").insert({}).select("id").single();
  await db.from("cart_items").insert({ cart_id: c!.id, variant_id: v!.id, quantity: 1 });
  const { data: o, error } = await db.rpc("place_order", { p_cart: c!.id, p_user: u.user!.id, p_customer: { email, phone: "+2348000000000", full_name: "Halima Musa" }, p_address: { line1: "1 Test St", city: "Abuja", country: "NG" }, p_shipping: ship!.id, p_provider: "transfer", p_currency: "USD", p_expected_total: 192000 });
  expect(error).toBeNull();

  await signIn(page);
  const sales = async () => Number((await page.locator("dt", { hasText: "Total sales" }).locator("xpath=following-sibling::dd[1]").innerText()).replace(/[^\d.]/g, ""));
  const before = await sales();
  await page.goto("/admin/orders");
  await page.getByLabel("Search orders").fill(email);
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("link", { name: o.number }).click();
  await expect(page.getByText("1 Test St")).toBeVisible();
  page.on("dialog", (d) => d.accept());
  await page.getByLabel(/Payment reference/).fill("BANK-42");
  await page.getByRole("button", { name: "Record payment" }).click();
  await expect(page.getByText("BANK-42")).toBeVisible();
  await page.getByLabel("Order status").selectOption("shipped");
  await page.getByLabel("Carrier").fill("DHL");
  await page.getByLabel("Tracking number").fill("TRK123");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Your order has been sent")).toBeVisible();
  await page.getByLabel("Order status").selectOption("delivered");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Your order was delivered")).toBeVisible();
  await page.goto("/admin");
  expect(await sales()).toBeGreaterThanOrEqual(before + 1920);
  await page.goto("/admin/customers");
  await page.getByLabel("Search customers").fill(email);
  await page.getByRole("button", { name: "Search" }).click();
  await page.getByRole("link", { name: "Halima Musa" }).click();
  await expect(page.getByRole("link", { name: o.number })).toBeVisible();
  await page.getByLabel("Private note").fill("Prefers WhatsApp");
  await page.getByRole("button", { name: "Save customer" }).click();
  await expect(page.getByText("Customer saved.")).toBeVisible();

  const guest = await (await browser.newContext()).newPage();
  await guest.goto("/account/login");
  await guest.getByLabel("Email").fill(email);
  await guest.getByLabel("Password").fill("buyer-buyer-1");
  await guest.getByRole("button", { name: "Sign in" }).click();
  await guest.getByText("Review Medal Pendant").click();
  await guest.getByLabel("5", { exact: true }).check();
  const words = `The weight is lovely ${Date.now()}`;
  await guest.getByLabel("What is it like to wear?").fill(words);
  await guest.getByRole("button", { name: "Send review" }).click();
  await expect(guest.getByText("Thank you.")).toBeVisible();
  await page.goto("/admin/reviews");
  await page.locator("li", { hasText: words }).getByRole("button", { name: "Publish" }).click();
  await expect(page.locator("li", { hasText: words }).getByText("Published")).toBeVisible();
  await guest.goto("/products/medal-pendant");
  await expect(guest.getByText(words)).toBeVisible();
});

test("site content, discounts, testimonials and policies reach the shop", async ({ page }) => {
  test.slow();
  const stamp = String(Date.now()).slice(-6), db = service();
  await signIn(page);
  await page.goto("/admin/content/announcement");
  await page.getByLabel("Text").first().fill(`Eid delivery ${stamp}`);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("The shop now shows this version.")).toBeVisible();
  await page.goto("/faq");
  await expect(page.getByText(`Eid delivery ${stamp}`)).toBeVisible();
  await page.goto("/admin/content/hero");
  await page.getByLabel("Headline").fill(`Hero ${stamp}`);
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("The shop now shows this version.")).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: `Hero ${stamp}` })).toBeVisible();

  await page.goto("/admin/manage/discounts/new");
  await page.getByLabel("Code").fill(`eid${stamp}`);
  await page.getByLabel("Value").fill("200");
  await page.getByRole("button", { name: "Save discount" }).click();
  await expect(page.getByText("Enter a whole percentage from 1 to 100.")).toBeVisible();
  await page.getByLabel("Value").fill("20");
  await page.getByRole("button", { name: "Save discount" }).click();
  await expect(page.getByRole("link", { name: `EID${stamp}` })).toBeVisible();

  await page.goto("/admin/manage/testimonials/new");
  await page.getByLabel("Customer name").fill(`Test ${stamp}`);
  await page.getByLabel("Quote").fill(`Quote ${stamp}`);
  await page.getByLabel("Published").check();
  await page.getByRole("button", { name: "Save testimonial" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText(`Quote ${stamp}`)).toBeVisible();

  await page.goto("/admin/manage/collections/new");
  await page.getByLabel("Name").fill(`Edit ${stamp}`);
  await page.getByLabel("Web address").fill(`edit-${stamp}`);
  await page.getByRole("button", { name: "Save collection" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  expect((await page.request.get(`/collections/edit-${stamp}`)).status()).toBe(200);

  await db.from("site_content").delete().in("key", ["announcement", "hero"]);
  await db.from("testimonials").delete().eq("author", `Test ${stamp}`);
  await db.from("collections").delete().eq("slug", `edit-${stamp}`);
  await db.from("discounts").delete().eq("code", `EID${stamp}`);
});

test("every dashboard page loads and fits a phone", async ({ page }) => {
  test.slow();
  await signIn(page);
  await page.setViewportSize({ width: 390, height: 800 });
  for (const p of ["", "?days=365", "/orders", "/customers", "/messages", "/products", "/products/new", "/reviews", "/content", "/content/social", "/content/about", "/pages", "/pages/returns", "/subscribers", "/manage/collections", "/manage/categories", "/manage/categories/new", "/manage/specifications", "/manage/purities", "/manage/topics", "/blog", "/blog/new", "/content/ring_guide", "/content/notices", "/manage/delivery", "/manage/faqs", "/manage/discounts/new"]) {
    const r = await page.goto(`/admin${p}`);
    expect(r!.status(), p).toBe(200);
    await expect(page.getByRole("heading", { level: 1 }), p).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), p).toBeLessThanOrEqual(0);
  }
});
