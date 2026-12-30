import { expect, test, type Page } from "@playwright/test";
import { anon, service } from "./setup";

const add = async (page: Page, slug: string, option?: string) => {
  await page.goto(`/products/${slug}`);
  if (option) await page.locator("#buy").getByText(option, { exact: true }).click();
  await page.locator("#buy").getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("dialog", { name: "Your cart" })).toBeVisible();
};
const fill = async (page: Page, email: string) => {
  await page.getByLabel("Full name").fill("Amina Bello");
  await page.getByRole("textbox", { name: "Email" }).fill(email);
  await page.getByRole("textbox", { name: "Phone number" }).fill("+234 800 000 0000");
  await page.getByLabel("Country").selectOption("NG");
  await page.getByLabel("Street address").fill("12 Marina Road");
  await page.getByLabel("Town or city").fill("Lagos");
};

test("every internal link on every public page works", async ({ page, request }) => {
  const seen = new Set<string>(["/"]), queue = ["/"], broken: string[] = [];
  while (queue.length) {
    const batch = queue.splice(0, 8);
    await Promise.all(batch.map(async (url) => {
      const r = await request.get(url);
      if (r.status() >= 400) return void broken.push(`${r.status()} ${url}`);
      if (!(r.headers()["content-type"] ?? "").includes("html")) return;
      for (const [, h] of (await r.text()).matchAll(/<a[^>]+href="(\/[^"#?]*)/g)) if (!seen.has(h) && !h.startsWith("/admin") && !/\/(edit|test-[a-z-]+)-\d+/.test(h)) /* records the admin tests create and delete */ { seen.add(h); queue.push(h); }
    }));
  }
  expect(broken).toEqual([]);
  expect(seen.size).toBeGreaterThan(40);
  await page.goto("/");
  for (const [name, url] of [["Shop", "/shop"], ["Collections", "/collections"], ["Blog", "/blog"], ["About us", "/about"], ["Contact", "/contact"], ["Home", "/"]]) {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${url}$`));
  }
});

test("filter, sort, search and load more", async ({ page }) => {
  await page.goto("/shop");
  await expect(page.locator("article")).toHaveCount(12);
  await page.getByRole("button", { name: "Load more" }).click();
  await expect.poll(() => page.locator("article").count()).toBeGreaterThan(12);
  const side = page.getByRole("complementary", { name: "Filters" });
  await side.getByLabel("Earrings").check();
  await expect(page.locator("article")).toHaveCount(4);
  await side.getByLabel("Highest price").fill("1000");
  await side.getByRole("button", { name: "Apply price" }).click();
  await expect(page.locator("article")).toHaveCount(2);
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page).toHaveURL(/\/shop$/);
  await page.getByLabel("Sort by").selectOption("price-asc");
  await expect(page.locator("article h3").first()).toHaveText("Dew Drops");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.getByRole("searchbox", { name: "Search the shop" }).fill("signet");
  await expect(page.getByRole("dialog", { name: "Search" }).getByRole("link", { name: "Inherit Signet" })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Results for “signet”" })).toBeVisible();
  await page.goto("/shop?q=zzzz");
  await expect(page.locator("#main").getByText("No pieces match that")).toBeVisible();
});

test("quick view, wishlist and recently viewed", async ({ page }) => {
  await page.goto("/collections/rings");
  const card = page.locator("article", { hasText: "Twine Ring" });
  await card.hover();
  await card.getByRole("button", { name: "Quick view: Twine Ring" }).click();
  const quick = page.getByRole("dialog", { name: "Quick view" });
  await quick.getByRole("button", { name: "Add to cart" }).click();
  await expect(quick.getByText("Choose a size first.")).toBeVisible();
  await quick.getByText("6", { exact: true }).click();
  await quick.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("dialog", { name: "Your cart" }).getByRole("link", { name: "Twine Ring" })).toBeVisible();
  await page.keyboard.press("Escape");
  await card.getByRole("button", { name: "Save Twine Ring to wishlist" }).click();
  await expect(page.getByRole("link", { name: "Wishlist, 1 saved" })).toBeVisible();
  await page.waitForTimeout(500);
  await page.goto("/wishlist");
  await expect(page.getByRole("heading", { name: "Twine Ring" })).toBeVisible();
  await page.goto("/products/open-cuff");
  await page.waitForTimeout(500);
  await page.goto("/products/dew-drops");
  await expect(page.getByRole("heading", { name: "Recently viewed" })).toBeVisible();
  await page.getByRole("button", { name: /Zoom in on image 1/ }).click();
  await expect(page.getByRole("dialog", { name: /enlarged/ })).toBeVisible();
});

test("cart: quantities, persistence, delivery, discount, removal", async ({ page, context }) => {
  await add(page, "everyday-hoops", "25 mm");
  await page.goto("/cart");
  await page.getByRole("button", { name: "One more" }).click();
  await expect(page.getByText("$1,440").first()).toBeVisible();
  const second = await context.newPage(); // a new tab, later
  await second.goto("/cart");
  await expect(second.getByText("$1,440").first()).toBeVisible();
  await second.close();
  await page.getByLabel(/Express insured delivery/).check();
  await expect(page.getByText("$1,485")).toBeVisible();
  await page.getByLabel("Discount code").fill("nonsense");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("This code is not valid.")).toBeVisible();
  await page.getByLabel("Discount code").fill("welcome10");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("−$144")).toBeVisible();
  await expect(page.getByText("$1,341")).toBeVisible();
  await page.getByRole("button", { name: "Remove Everyday Hoops" }).click();
  await expect(page.getByText("Nothing here yet.")).toBeVisible();
});

test("checkout validates, places a real unpaid order, reserves stock, and can be tracked", async ({ page }) => {
  const db = service(), email = `guest-${Date.now()}@example.com`;
  const stock = async () => (await db.from("product_variants").select("stock, products!inner(slug)").eq("products.slug", "open-cuff").single()).data!.stock;
  const { data: v } = await db.from("product_variants").select("id, products!inner(slug)").eq("products.slug", "open-cuff").single();
  await db.from("product_variants").update({ stock: 2 }).eq("id", v!.id);
  await page.goto("/products/open-cuff");
  await page.locator("#buy").getByRole("button", { name: "Buy now" }).click();
  await expect(page).toHaveURL(/\/checkout/);
  await page.getByRole("button", { name: /Place order/ }).click();
  await expect(page.getByText("Enter the street address.")).toBeVisible();
  await expect(page.getByText("Enter an email address like name@example.com.")).toBeVisible();
  await expect(page.getByLabel("Full name")).toBeFocused();
  await fill(page, email);
  await page.getByLabel(/Express insured delivery/).check();
  await expect(page.getByRole("button", { name: "Place order, $2,325" })).toBeEnabled();
  await page.getByRole("button", { name: /Place order/ }).click();
  await expect(page.getByRole("heading", { name: "Thank you, Amina. We have your order." })).toBeVisible();
  await expect(page.getByText("Not yet received")).toBeVisible(); // never shown as paid
  expect(await stock()).toBe(1);
  const number = page.url().match(/UG-\d+/)![0];
  const bare = await page.request.get(`/order/${number}`);
  expect(bare.status()).toBe(404); // private without its key
  await page.goto("/track");
  await page.getByLabel("Order number").fill(number);
  await page.getByLabel("Email used for the order").fill("someone@else.com");
  await page.getByRole("button", { name: "Find my order" }).click();
  await expect(page.getByText("We could not find an order")).toBeVisible();
  await page.getByLabel("Email used for the order").fill(email);
  await page.getByRole("button", { name: "Find my order" }).click();
  await expect(page).toHaveURL(new RegExp(number));
});

test("two shoppers cannot buy the same last piece", async () => {
  const db = service();
  const { data: product } = await db.from("products").insert({ slug: `race-${Date.now()}`, name: "Race", price: 1000, status: "active" }).select("id").single();
  const { data: v } = await db.from("product_variants").insert({ product_id: product!.id, stock: 1 }).select("id").single();
  const { data: ship } = await db.from("shipping_methods").select("id, price").order("position").limit(1).single();
  const buy = async () => {
    const { data: c } = await db.from("carts").insert({}).select("id").single();
    await db.from("cart_items").insert({ cart_id: c!.id, variant_id: v!.id, quantity: 1 });
    return () => db.rpc("place_order", { p_cart: c!.id, p_user: null, p_customer: { email: "race@example.com", phone: "0", full_name: "Race" }, p_address: { country: "GB" }, p_shipping: ship!.id, p_provider: "transfer", p_currency: "USD", p_expected_total: 1000 + ship!.price });
  };
  const buyers = await Promise.all([buy(), buy(), buy(), buy()]);
  const results = await Promise.all(buyers.map((b) => b()));
  expect(results.filter((r) => !r.error)).toHaveLength(1);
  expect(results.filter((r) => r.error?.message.startsWith("OUT_OF_STOCK"))).toHaveLength(3);
  // a stale or tampered total is refused
  await db.from("product_variants").update({ stock: 5 }).eq("id", v!.id);
  const { data: c } = await db.from("carts").insert({}).select("id").single();
  await db.from("cart_items").insert({ cart_id: c!.id, variant_id: v!.id, quantity: 1 });
  const cheap = await db.rpc("place_order", { p_cart: c!.id, p_user: null, p_customer: { email: "r@example.com", phone: "0", full_name: "R" }, p_address: { country: "GB" }, p_shipping: ship!.id, p_provider: "transfer", p_currency: "USD", p_expected_total: 1 });
  expect(cheap.error?.message).toBe("TOTAL_CHANGED");
  const { data: o } = await db.from("orders").select("id").eq("email", "race@example.com").order("created_at", { ascending: false }).limit(1).single();
  expect((await db.rpc("cancel_order", { p_order: o!.id, p_reason: "test" })).data).toBe(true);
  expect((await db.rpc("cancel_order", { p_order: o!.id, p_reason: "test" })).data).toBe(false); // stock returns once only
  expect((await db.from("product_variants").select("stock").eq("id", v!.id).single()).data!.stock).toBe(6);
  await db.from("orders").delete().eq("id", o!.id);
  await db.from("products").delete().eq("id", product!.id);
});

test("account: register, keep the guest cart, order, sign out, sign in", async ({ page }) => {
  const email = `customer-${Date.now()}@example.com`;
  await add(page, "point-studs");
  await page.goto("/account/register");
  await page.getByLabel("Full name").fill("Zara Ahmed");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password").fill("short");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Use at least 8 characters.")).toBeVisible();
  await page.getByLabel("Password").fill("long-enough-1");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Hello, Zara" })).toBeVisible();
  await page.goto("/checkout");
  await expect(page.getByRole("textbox", { name: "Email" })).toHaveValue(email);
  await fill(page, email);
  await expect(page.getByRole("button", { name: "Place order, $2,980" })).toBeEnabled();
  await page.getByRole("button", { name: /Place order/ }).click();
  await expect(page).toHaveURL(/UG-\d+/);
  await page.goto("/account");
  await expect(page.getByText("Point Studs")).toBeVisible();
  await page.goto("/admin"); // a customer is not an owner
  await expect(page).toHaveURL(/admin\/login/);
  await page.goto("/account");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/:\d+\/$/);
  await service().from("rate_limits").delete().neq("key", ""); // the other tests sign in from this address too
  await page.goto("/account/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("do not match")).toBeVisible();
  await page.getByLabel("Password").fill("long-enough-1");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Hello, Zara" })).toBeVisible();
});

test("contact and newsletter forms save", async ({ page }) => {
  const stamp = String(Date.now());
  await page.goto("/contact");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await page.getByLabel("Name").fill("Tola");
  await page.getByLabel("Email", { exact: true }).fill("tola@example.com");
  await page.getByLabel("Message").fill(`Can you engrave the signet? ${stamp}`);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Message sent.")).toBeVisible();
  await page.goto("/");
  await page.getByLabel("Email address").fill(`news-${stamp}@example.com`);
  await page.getByRole("button", { name: "Sign up" }).click();
  await expect(page.getByText("You are on the list.")).toBeVisible();
  const db = service();
  expect((await db.from("contact_messages").select("id").ilike("message", `%${stamp}%`)).data).toHaveLength(1);
  expect((await db.from("newsletter_subscribers").select("email").eq("email", `news-${stamp}@example.com`)).data).toHaveLength(1);
});

test("the public key cannot read or change private data", async () => {
  const db = anon();
  for (const t of ["orders", "order_items", "profiles", "carts", "cart_items", "discounts", "contact_messages", "newsletter_subscribers", "admin_users", "customer_notes", "rate_limits", "admin_customers"]) {
    const { data, error } = await db.from(t).select("*").limit(1);
    expect(error ?? data?.length === 0, t).toBeTruthy();
    if (!error) expect(data).toEqual([]);
  }
  expect((await db.from("products").update({ price: 1 }).neq("slug", "").select()).error).toBeTruthy();
  expect((await db.rpc("place_order", {} as never)).error).toBeTruthy();
  expect((await db.rpc("admin_analytics", { p_days: 30 })).error).toBeTruthy();
  expect((await db.rpc("mark_order_paid", { p_order: crypto.randomUUID(), p_reference: "x" })).error).toBeTruthy();
  expect((await db.storage.from("media").upload("x.png", new Blob(["x"], { type: "image/png" }))).error).toBeTruthy();
  // a signed-in customer gains nothing either
  const { data } = await db.auth.signUp({ email: `probe-${Date.now()}@example.com`, password: "probe-probe-1" });
  expect((await db.from("admin_users").insert({ user_id: data.user!.id })).error).toBeTruthy();
  await db.from("products").update({ price: 1 }).neq("slug", "");
  expect((await db.from("products").select("id").eq("price", 1)).data).toEqual([]);
  expect((await db.from("orders").select("id")).data).toEqual([]);
  expect((await db.rpc("admin_analytics", { p_days: 30 })).error).toBeTruthy();
});

for (const width of [360, 768, 1024]) {
  test(`no sideways scrolling at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const url of ["/", "/shop", "/collections", "/collections/rings", "/collections/bags", "/collections/mens-watches", "/blog", "/products/sunday-top-handle", "/products/quarter-past-watch", "/products/first-light-solitaire", "/cart", "/checkout", "/about", "/contact", "/faq", "/policies/returns", "/track", "/account/login", "/admin/login"]) {
      await page.goto(url);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), url).toBeLessThanOrEqual(0);
    }
  });
}

test("phone: menu, filters and buying", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Shop", exact: true }).click();
  await expect(page).toHaveURL(/shop/);
  await page.getByRole("button", { name: "Filter" }).click();
  const sheet = page.getByRole("dialog", { name: "Filters" });
  await sheet.getByLabel("Bracelets").check();
  await sheet.getByRole("button", { name: "Show 4 pieces" }).click();
  await page.getByRole("link", { name: "Kin Bracelet" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Kin Bracelet" })).toBeVisible();
  await page.locator("#reviews").scrollIntoViewIfNeeded();
  await page.getByRole("link", { name: "Choose options" }).click();
  await page.locator("#buy").getByText("17 cm").click();
  await page.locator("#buy").getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("dialog", { name: "Your cart" }).getByRole("link", { name: "Check out" }).click();
  await expect(page.getByRole("heading", { name: "Checkout" })).toBeVisible();
});
