/** Simple records the owner manages with a list and a form. Add one here and it appears in the dashboard. */
export type RField = { name: string; label: string; hint?: string; required?: boolean; max?: number; type: "text" | "textarea" | "slug" | "code" | "money" | "number" | "toggle" | "image" | "datetime" | "countries" | "select"; options?: [string, string][]; nullable?: boolean; initial?: string | number | boolean };
export type Resource = {
  table: "collections" | "discounts" | "shipping_methods" | "testimonials" | "faqs"; one: string; title: string; intro: string; tag: "catalog" | "content" | null;
  order: string; name: string; columns: [string, string][]; fields: RField[]; footnote?: string;
};
const position: RField = { name: "position", label: "Order in lists", type: "number", hint: "Lower numbers come first", initial: 0 };
export const resources: Record<string, Resource> = {
  collections: {
    table: "collections", one: "collection", title: "Collections", intro: "Categories say what a piece is. Edits are curated groups. Assign products from each product’s page.", tag: "catalog", order: "position", name: "name",
    columns: [["name", "Name"], ["kind", "Kind"], ["rule", "Fills itself"], ["is_published", "Visible"]],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 80 }, { name: "slug", label: "Web address", type: "slug", required: true, hint: "Lowercase letters, numbers and hyphens" },
      { name: "description", label: "Description", type: "textarea", max: 400 }, { name: "image_path", label: "Image", type: "image", nullable: true },
      { name: "kind", label: "Kind", type: "select", options: [["category", "Category"], ["edit", "Edit"]], initial: "category" },
      { name: "rule", label: "Which products", type: "select", nullable: true, options: [["", "Products I assign"], ["new", "Added in the last 30 days"], ["bestseller", "Marked as bestseller"], ["featured", "Marked as featured"]] },
      { name: "is_featured", label: "Show on the homepage", type: "toggle", hint: "The first four are used", initial: false }, { name: "is_published", label: "Visible in the shop", type: "toggle", initial: true }, position,
    ],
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
