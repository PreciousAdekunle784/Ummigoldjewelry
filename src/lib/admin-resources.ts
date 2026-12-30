/** Simple records the owner manages with a list and a form. Add one here and it appears in the dashboard. */
export type RField = { name: string; label: string; hint?: string; required?: boolean; max?: number; type: "text" | "textarea" | "slug" | "code" | "money" | "number" | "toggle" | "image" | "datetime" | "countries" | "select" | "reference" | "multi"; options?: [string, string][]; nullable?: boolean; initial?: string | number | boolean;
  /** reference: what "none" is called. The choices for reference and multi are read from the database. */ none?: string;
  /** Hidden while the named field has a value. */ unless?: string; /** Cannot change once saved. */ locked?: boolean; upper?: boolean; pattern?: [string, string] };
export type Resource = {
  table: "collections" | "spec_fields" | "gold_purities" | "blog_categories" | "discounts" | "shipping_methods" | "testimonials" | "faqs"; one: string; title: string; intro: string; tag: "catalog" | "content" | "blog" | null;
  /** Always saved with these values, and only rows that have them are listed. */ fixed?: Record<string, string | null>;
  order: string; name: string; columns: [string, string][]; fields: RField[]; footnote?: string;
};
const position: RField = { name: "position", label: "Order in lists", type: "number", hint: "Lower numbers come first", initial: 0 };
const slug: RField = { name: "slug", label: "Web address", type: "slug", hint: "Lowercase letters, numbers and hyphens. Leave empty to make one from the name." };
export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").replace(/^-|-$/g, "");
export const resources: Record<string, Resource> = {
  categories: {
    table: "collections", fixed: { kind: "category", rule: null }, one: "category", title: "Categories", intro: "A main category, such as Jewellery or Bags, decides which specifications its products have. Everything else sits inside one. The shop menu, filters and pages follow what you set here.", tag: "catalog", order: "position", name: "name",
    columns: [["name", "Name"], ["parent_id", "Inside"], ["spec_keys", "Specifications"], ["is_published", "Visible"]],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 80 }, slug,
      { name: "parent_id", label: "Inside", type: "reference", none: "Nothing, this is a main category", hint: "A category can sit inside a main category, one level deep" },
      { name: "spec_keys", label: "Specifications its products use", type: "multi", unless: "parent_id", hint: "Only these are asked for when you add a product and shown in the shop. Add new ones under Specifications." },
      { name: "description", label: "Description", type: "textarea", max: 400 }, { name: "image_path", label: "Image", type: "image", nullable: true, hint: "Without one, the main category’s image is used" },
      { name: "size_guide", label: "Show the ring sizing guide", type: "toggle", hint: "Adds “Find your ring size” to every product in this category", initial: false },
      { name: "is_featured", label: "Show on the homepage", type: "toggle", initial: false }, { name: "is_published", label: "Visible in the shop", type: "toggle", initial: true }, position,
    ],
  },
  collections: {
    table: "collections", fixed: { kind: "edit" }, one: "collection", title: "Collections", intro: "Curated groups that cut across categories, such as gifts or new arrivals. Assign products from each product’s page, or let a collection fill itself.", tag: "catalog", order: "position", name: "name",
    columns: [["name", "Name"], ["rule", "Fills itself"], ["is_published", "Visible"]],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 80 }, slug,
      { name: "description", label: "Description", type: "textarea", max: 400 }, { name: "image_path", label: "Image", type: "image", nullable: true },
      { name: "rule", label: "Which products", type: "select", nullable: true, options: [["", "Products I assign"], ["new", "Added in the last 30 days"], ["bestseller", "Marked as bestseller"], ["featured", "Marked as featured"]] },
      { name: "is_featured", label: "Show on the homepage", type: "toggle", initial: false }, { name: "is_published", label: "Visible in the shop", type: "toggle", initial: true }, position,
    ],
  },
  specifications: {
    table: "spec_fields", one: "specification", title: "Specifications", intro: "What can be recorded about a product. After adding one, open Categories and tick it for the main categories that need it.", tag: "catalog", order: "position", name: "label",
    columns: [["label", "Name"], ["type", "Kind"], ["unit", "Unit"], ["is_filter", "Shop filter"], ["is_highlight", "Highlighted"]],
    fields: [
      { name: "label", label: "Name", type: "text", required: true, max: 60 },
      { name: "type", label: "Kind", type: "select", options: [["text", "Text"], ["number", "Number"], ["choice", "Choose from a list"]], initial: "text", locked: true },
      { name: "options", label: "Choices", type: "textarea", max: 2000, hint: "One per line. Only used for “Choose from a list”." },
      { name: "unit", label: "Unit", type: "text", max: 12, hint: "Added after a number, such as mm or g" }, { name: "hint", label: "Help text", type: "text", max: 200, hint: "Shown to you when adding a product" },
      { name: "is_filter", label: "Customers can filter by it", type: "toggle", initial: false }, { name: "is_highlight", label: "Show it at the top of the product page", type: "toggle", initial: false, hint: "Otherwise it is listed under Specifications" }, position,
    ],
  },
  purities: {
    table: "gold_purities", one: "gold purity", title: "Gold purities", intro: "The purities you sell. Karat (K) is how pure the gold is. Diamond weight in carats (ct) is a separate field on each product.", tag: "catalog", order: "position", name: "code",
    columns: [["code", "Purity"], ["fineness", "Hallmark number"], ["is_active", "Can be chosen"]],
    fields: [
      { name: "code", label: "Purity", type: "text", required: true, hint: "A number and K, such as 18K", upper: true, pattern: ["^[0-9]{1,2}K$", "Use a number and K, such as 18K."] },
      { name: "fineness", label: "Hallmark number", type: "text", required: true, hint: "Parts of pure gold in a thousand, such as 750", pattern: ["^[0-9]{3}$", "Use three digits, such as 750."] },
      { name: "is_active", label: "Can be chosen for products", type: "toggle", initial: true }, position,
    ],
  },
  topics: {
    table: "blog_categories", one: "article category", title: "Article categories", intro: "Group articles on the blog. A category appears there once it has a published article.", tag: "blog", order: "position", name: "name",
    columns: [["name", "Name"], ["slug", "Web address"]],
    fields: [{ name: "name", label: "Name", type: "text", required: true, max: 60 }, slug, position],
  },
  discounts: {
    table: "discounts", one: "discount", title: "Discounts", intro: "Codes customers enter in their cart.", tag: null, order: "created_at", name: "code",
    columns: [["code", "Code"], ["type", "Type"], ["value", "Value"], ["uses", "Used"], ["ends_at", "Ends"], ["is_active", "Active"]],
    fields: [
      { name: "code", label: "Code", type: "code", required: true, hint: "3 to 32 letters, numbers or hyphens" },
      { name: "type", label: "Type", type: "select", options: [["percent", "Percentage off"], ["fixed", "Amount off"], ["free_shipping", "Free delivery"]], initial: "percent" },
      { name: "value", label: "Value", type: "number", hint: "Percent (10 = 10%) or amount in your currency. Ignored for free delivery.", initial: 10 },
      { name: "min_subtotal", label: "Minimum spend", type: "money", initial: 0 }, { name: "starts_at", label: "Starts (UTC)", type: "datetime", nullable: true }, { name: "ends_at", label: "Ends (UTC)", type: "datetime", nullable: true },
      { name: "max_uses", label: "Maximum uses", type: "number", nullable: true, hint: "Leave empty for no limit" }, { name: "is_active", label: "Active", type: "toggle", initial: true },
    ],
  },
  delivery: {
    table: "shipping_methods", one: "delivery option", title: "Delivery options", intro: "Shown in the cart and at checkout.", tag: "content", order: "position", name: "name",
    columns: [["name", "Name"], ["estimate", "Estimate"], ["price", "Price"], ["free_over", "Free over"], ["countries", "Countries"], ["is_active", "Active"]],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 80 }, { name: "estimate", label: "Estimated time", type: "text", max: 80 }, { name: "price", label: "Price", type: "money", initial: 0 },
      { name: "free_over", label: "Free on orders over", type: "money", nullable: true, hint: "Leave empty if it is never free" }, { name: "countries", label: "Countries", type: "countries", hint: "Two-letter codes separated by commas, such as NG, GH, GB. Leave empty for everywhere." },
      { name: "is_active", label: "Active", type: "toggle", initial: true }, position,
    ],
  },
  testimonials: {
    table: "testimonials", one: "testimonial", title: "Testimonials", intro: "Shown on the homepage once published. Use real customers’ words, with their permission.", tag: "content", order: "position", name: "author",
    columns: [["author", "Customer"], ["quote", "Quote"], ["is_published", "Published"]],
    fields: [{ name: "author", label: "Customer name", type: "text", required: true, max: 80 }, { name: "detail", label: "Detail", type: "text", hint: "City or the piece they bought", max: 80 }, { name: "quote", label: "Quote", type: "textarea", required: true, max: 500 }, { name: "is_published", label: "Published", type: "toggle", initial: false }, position],
  },
  faqs: {
    table: "faqs", one: "question", title: "Questions and answers", intro: "Shown on the FAQ page, grouped by topic.", tag: "content", order: "position", name: "question",
    columns: [["question", "Question"], ["topic", "Topic"]],
    fields: [{ name: "topic", label: "Topic", type: "text", required: true, max: 60, initial: "Orders" }, { name: "question", label: "Question", type: "text", required: true, max: 200 }, { name: "answer", label: "Answer", type: "textarea", required: true, max: 3000 }, position],
  },
};
