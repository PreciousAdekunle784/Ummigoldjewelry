/**
 * Everything the owner can edit under Admin → Site content.
 * `defaults` is what the site shows until a value is saved; `editor` describes the form.
 * To make something new editable, add it to both: the form, storage and types follow.
 */
export const defaults = {
  store: {
    currency: "USD",
    email: "",
    phone: "",
    whatsapp: "",
    address: "",
    hours: "",
    instagram: "",
    tiktok: "",
    facebook: "",
    pinterest: "",
  },
  payment: {
    transfer_enabled: true,
    transfer_label: "Bank transfer",
    transfer_instructions:
      "We will contact you with transfer details using the email and phone number you gave us. Your pieces are reserved in the meantime and sent once payment has cleared.",
  },
  announcement: {
    enabled: true,
    messages: [
      { text: "Free insured delivery on orders over $500", href: "/policies/shipping" },
      { text: "Need help with sizing? Ask us before you order", href: "/contact" },
    ],
  },
  hero: {
    title: "Gold worth handing down",
    text: "Bangles, chains and rings with enough weight to be worn for a lifetime, and then by someone else.",
    cta_label: "Shop now",
    cta_href: "/shop",
    link_label: "See the collections",
    link_href: "/collections",
    image: "/samples/night-ring.webp",
    image_mobile: "/samples/night-stones.webp",
  },
  story: {
    title: "Ummi means “my mother”",
    text: "For many of us, gold begins with her. The bangles you heard before she entered the room. The chain she never took off. The ring she promised would be yours.\n\nWe make jewellery for that kind of life: pieces chosen carefully, worn constantly, and passed on with a story attached.",
    link_label: "Read our story",
    link_href: "/about",
    image: "/samples/story-3.webp",
  },
  craft: {
    enabled: true,
    title: "What a goldsmith looks at first",
    items: [
      { title: "The weight", text: "Good gold feels heavier than it looks. We list the grams on every piece, so you know before you hold it." },
      { title: "The edge", text: "Follow the rim, where metal meets skin. It should be smooth enough to forget by the end of the first day." },
      { title: "The number", text: "Somewhere inside there is a small stamp. It tells you how much of what you are wearing is pure gold." },
    ],
    number: "750",
    number_text: "parts gold in every thousand. That is 18K.",
  },
  campaign: {
    enabled: true,
    title: "Layer it. Then add one more.",
    text: "Heavy links, open links and a medal to anchor them. Start with one chain and build from there.",
    cta_label: "Shop necklaces",
    cta_href: "/collections/necklaces",
    image: "/samples/campaign-desktop.webp",
    image_mobile: "/samples/campaign-mobile.webp",
  },
  promises: {
    title: "Before you buy, know what you are buying",
    items: [
      { title: "Fineness on every piece", text: "Gold content, weight and stones are listed on each product page, not in the small print." },
      { title: "Delivery priced up front", text: "See what delivery costs in your cart, before you enter a single detail." },
      { title: "Insured until it is in your hands", text: "Every parcel is insured in transit and signed for on arrival." },
      { title: "Faulty on arrival? Tell us", text: "Let us know within 24 hours of receiving your order and we will help you put it right." },
    ],
  },
  social: {
    title: "Worn, stacked and shared",
    images: [
      { image: "/samples/morning-bangles-2.webp", href: "", alt: "Gold bangles in window light" },
      { image: "/samples/story-4.webp", href: "", alt: "A pearl earring beside a solitaire ring" },
      { image: "/samples/daughter-chain-3.webp", href: "", alt: "Close view of an oval link chain" },
      { image: "/samples/crescent-hoops-1.webp", href: "", alt: "A pair of sculpted gold hoops" },
      { image: "/samples/twine-ring-2.webp", href: "", alt: "A twisted gold ring casting a shadow" },
    ],
  },
  newsletter: {
    title: "First to see new pieces",
    text: "An occasional letter when something new is ready. Nothing else.",
  },
  product: {
    delivery: "Standard insured delivery takes 5 to 8 working days. Express takes 2 to 3. Prices are shown in your cart.",
  },
  notices: {
    final: "Once payment has been made, an order cannot be changed or cancelled. Please check your items, sizes and delivery address before you pay.",
    faulty: "If anything arrives faulty or damaged, tell us within 24 hours of receiving your order and we will help. We accept returns only for faults attributable to UMMIGOLD, not for a change of mind.",
  },
  ring_guide: {
    title: "Find your ring size",
    text: "",
    file: "",
    pending: "Our own sizing guide is being prepared and will be here soon. Until then, write to us and we will help you choose your size before you order.",
  },
  about: {
    title: "The jewellery you remember was always on someone",
    intro: "UMMIGOLD takes its name from the Arabic word for “my mother”, because that is where most of us first saw gold being worn.",
    image: "/samples/night-about.webp",
    sections: [
      {
        title: "Made to be kept",
        text: "We start with weight and proportion. A chain should drape. A bangle should sound like something. A ring should be comfortable enough that you stop noticing it, and good enough that other people do not.",
        image: "/samples/story-2.webp",
      },
      {
        title: "Plain about materials",
        text: "Gold is sold by its fineness, so we put that number next to every piece: 750 for 18k, 875 for 21k, 916 for 22k. Weight and stones are listed too. You should never have to ask what something is made of.",
        image: "/samples/medal-pendant-3.webp",
      },
      {
        title: "Here after the sale",
        text: "Jewellery that is worn every day needs looking after. Write to us about sizing, care or a clasp that has loosened, and a person will reply.",
        image: "/samples/story-4.webp",
      },
    ],
  },
} as const;

type Widen<T> = T extends string ? string : T extends boolean ? boolean : T extends readonly (infer U)[] ? Widen<U>[] : { -readonly [K in keyof T]: Widen<T[K]> };
export type SiteContent = Widen<typeof defaults>;
export type ContentKey = keyof SiteContent;

export type Field =
  | { name: string; label: string; type: "text" | "textarea" | "image" | "file" | "toggle" | "url"; hint?: string }
  | { name: string; label: string; type: "select"; options: [string, string][]; hint?: string }
  | { name: string; label: string; type: "list"; item: string; fields: Field[]; hint?: string };

const cta = (n = "cta", l = "Button"): Field[] => [
  { name: `${n}_label`, label: `${l} text`, type: "text" },
  { name: `${n}_href`, label: `${l} link`, type: "url", hint: "A page on this site such as /shop, or a full address" },
];

export const editor: Record<ContentKey, { title: string; description: string; fields: Field[] }> = {
  store: {
    title: "Store details", description: "Contact details, social links and currency. Anything left empty is hidden from the site.",
    fields: [
      { name: "email", label: "Customer email", type: "text" },
      { name: "phone", label: "Phone", type: "text" },
      { name: "whatsapp", label: "WhatsApp number", type: "text", hint: "With country code, for example +234 800 000 0000" },
      { name: "address", label: "Address", type: "textarea" },
      { name: "hours", label: "Opening hours", type: "text" },
      { name: "instagram", label: "Instagram link", type: "url" },
      { name: "tiktok", label: "TikTok link", type: "url" },
      { name: "facebook", label: "Facebook link", type: "url" },
      { name: "pinterest", label: "Pinterest link", type: "url" },
      { name: "currency", label: "Currency", type: "select", options: [["USD", "US dollar"], ["GBP", "British pound"], ["EUR", "Euro"], ["NGN", "Nigerian naira"], ["AED", "UAE dirham"], ["CAD", "Canadian dollar"]], hint: "Changes the symbol only. Existing prices are not converted." },
    ],
  },
  payment: {
    title: "Payment", description: "Card payment appears by itself once Stripe keys are set on the server.",
    fields: [
      { name: "transfer_enabled", label: "Accept orders paid by bank transfer", type: "toggle" },
      { name: "transfer_label", label: "Name shown at checkout", type: "text" },
      { name: "transfer_instructions", label: "Instructions shown after ordering", type: "textarea" },
    ],
  },
  announcement: {
    title: "Announcement bar", description: "The slim line at the very top of the shop.",
    fields: [
      { name: "enabled", label: "Show the bar", type: "toggle" },
      { name: "messages", label: "Messages", type: "list", item: "message", hint: "With more than one, they take turns.", fields: [{ name: "text", label: "Text", type: "text" }, { name: "href", label: "Link (optional)", type: "url" }] },
    ],
  },
  hero: {
    title: "Homepage hero", description: "The first thing visitors see.",
    fields: [
      { name: "title", label: "Headline", type: "text" }, { name: "text", label: "Supporting text", type: "textarea" },
      ...cta(), ...cta("link", "Second link"),
      { name: "image", label: "Wide image", type: "image", hint: "Landscape, at least 2400 px wide. Dark images work best: the text is light and sits on the left." },
      { name: "image_mobile", label: "Phone image", type: "image", hint: "Portrait, at least 1000 px wide. The text sits in the lower half." },
    ],
  },
  story: {
    title: "Homepage brand story", description: "The editorial section halfway down the homepage.",
    fields: [{ name: "title", label: "Headline", type: "text" }, { name: "text", label: "Text", type: "textarea" }, ...cta("link", "Link"), { name: "image", label: "Image", type: "image" }],
  },
  craft: {
    title: "Homepage craft story", description: "The dark chapter where a ring turns as visitors scroll, then opens onto the rest of the page.",
    fields: [
      { name: "enabled", label: "Show this chapter", type: "toggle" },
      { name: "title", label: "Headline", type: "text" },
      { name: "items", label: "Moments", type: "list", item: "moment", hint: "Three work best: each has its own turn of the ring.", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea" }] },
      { name: "number", label: "Number inside the ring", type: "text", hint: "A fineness such as 750, 875 or 916" },
      { name: "number_text", label: "What the number means", type: "text" },
    ],
  },
  campaign: {
    title: "Promotional banner", description: "A full-width campaign on the homepage.",
    fields: [
      { name: "enabled", label: "Show the banner", type: "toggle" },
      { name: "title", label: "Headline", type: "text" }, { name: "text", label: "Text", type: "textarea" }, ...cta(),
      { name: "image", label: "Wide image", type: "image", hint: "Dark images work best: the text is light." }, { name: "image_mobile", label: "Phone image", type: "image" },
    ],
  },
  promises: {
    title: "Why shop with us", description: "Reassurance on the homepage. Only promise what you do.",
    fields: [{ name: "title", label: "Headline", type: "text" }, { name: "items", label: "Reasons", type: "list", item: "reason", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea" }] }],
  },
  social: {
    title: "Social gallery", description: "Images from Instagram or your own shoots.",
    fields: [{ name: "title", label: "Headline", type: "text" }, { name: "images", label: "Images", type: "list", item: "image", fields: [{ name: "image", label: "Image", type: "image" }, { name: "alt", label: "Describe the image", type: "text" }, { name: "href", label: "Link to the post (optional)", type: "url" }] }],
  },
  newsletter: {
    title: "Newsletter", description: "The sign-up section above the footer.",
    fields: [{ name: "title", label: "Headline", type: "text" }, { name: "text", label: "Text", type: "textarea" }],
  },
  product: {
    title: "Product page delivery note", description: "A short summary shown on every product.",
    fields: [{ name: "delivery", label: "Delivery", type: "textarea" }],
  },
  notices: {
    title: "Order policy notices", description: "The two short notices customers see before they pay and with their order. The full pages are under Policies.",
    fields: [
      { name: "final", label: "Paid orders cannot be changed or cancelled", type: "textarea", hint: "Shown in the cart, beside the payment button, on the card payment page and in order emails" },
      { name: "faulty", label: "Faulty items and returns", type: "textarea", hint: "Shown on product pages, in the cart and checkout, on orders and in order emails" },
    ],
  },
  ring_guide: {
    title: "Ring sizing guide", description: "Opens from “Find your ring size” on ring pages. Upload the official guide here when it is ready.",
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "file", label: "Official guide", type: "file", hint: "An image or a PDF, up to 15 MB. Until you add a guide or instructions, customers see the message below." },
      { name: "text", label: "Instructions (optional)", type: "textarea", hint: "Start a line with ## for a heading, or - for a list" },
      { name: "pending", label: "Message until the guide is ready", type: "textarea" },
    ],
  },
  about: {
    title: "About page", description: "Your brand story.",
    fields: [
      { name: "title", label: "Headline", type: "text" }, { name: "intro", label: "Introduction", type: "textarea" }, { name: "image", label: "Main image", type: "image" },
      { name: "sections", label: "Sections", type: "list", item: "section", fields: [{ name: "title", label: "Title", type: "text" }, { name: "text", label: "Text", type: "textarea" }, { name: "image", label: "Image", type: "image" }] },
    ],
  },
};
