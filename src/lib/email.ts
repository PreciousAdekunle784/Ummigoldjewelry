import "server-only";
import { getContent } from "./content";
import { env } from "./env";
import { formatMoney } from "./money";
import type { Tables } from "./database.types";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Sends through Resend when RESEND_API_KEY is set. Email never blocks an order: failures are logged and return false. */
export async function sendEmail(to: string, subject: string, paragraphs: string[], link?: { label: string; href: string }, replyTo?: string) {
  const key = process.env.RESEND_API_KEY, from = process.env.EMAIL_FROM;
  if (!key || !from) return false;
  const html = `<div style="background:#faf7f0;padding:40px 20px;font-family:Helvetica,Arial,sans-serif;color:#24211e"><div style="max-width:520px;margin:auto"><p style="font-family:Georgia,serif;font-size:22px;letter-spacing:.12em;margin:0 0 32px">UMMIGOLD</p>${paragraphs.map((p) => `<p style="font-size:15px;line-height:1.6;margin:0 0 16px;white-space:pre-line">${esc(p)}</p>`).join("")}${link ? `<p style="margin:28px 0"><a href="${esc(link.href)}" style="background:#24211e;color:#faf7f0;padding:14px 24px;text-decoration:none;font-size:14px">${esc(link.label)}</a></p>` : ""}</div></div>`;
  const text = [...paragraphs, link ? `${link.label}: ${link.href}` : ""].join("\n\n");
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, html, text, ...(replyTo && { reply_to: replyTo }) }), signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) console.error("Email was not accepted", r.status, await r.text());
    return r.ok;
  } catch (e) {
    console.error("Email could not be sent", e);
    return false;
  }
}

type Order = Tables<"orders">;
export const orderUrl = (o: Pick<Order, "number" | "access_token">) => `${env.siteUrl}/order/${o.number}?key=${o.access_token}`;
const faultyUrl = (o: Pick<Order, "number">) => `${env.siteUrl}/contact?subject=${encodeURIComponent(`Faulty item, order ${o.number}`)}`;
/** The owner's policies, in the same words as the shop. */
const notices = async (o: Order) => { const { notices: n } = await getContent(); return { final: n.final, faulty: `${n.faulty}\n\nReport a faulty item: ${faultyUrl(o)}` }; };
const view = (o: Order) => ({ label: "View your order", href: orderUrl(o) });

export const emailOrderReceived = async (o: Order, items: Tables<"order_items">[], instructions?: string) => {
  const n = await notices(o);
  return sendEmail(o.email, `We have your order ${o.number}`, [
    `Hello ${o.full_name},`, `Thank you for your order. Your items are reserved.`,
    items.map((i) => `${i.quantity} × ${i.name}${i.variant_label ? ` (${i.variant_label})` : ""}, ${formatMoney(i.unit_price * i.quantity, o.currency)}`).join("\n"),
    `Total: ${formatMoney(o.total, o.currency)}`, ...(instructions ? [instructions] : []), n.final, n.faulty,
  ], view(o));
};
export const emailOrderPaid = async (o: Order) =>
  sendEmail(o.email, `Payment received for ${o.number}`, [`Hello ${o.full_name},`, `We have received your payment of ${formatMoney(o.total, o.currency)} and are preparing your order.`, "Your order is now confirmed and can no longer be changed or cancelled.", (await notices(o)).faulty], view(o));
export const emailOrderShipped = async (o: Order) =>
  sendEmail(o.email, `Your order ${o.number} is on its way`, [`Hello ${o.full_name},`, `Your order has been sent${o.carrier ? ` with ${o.carrier}` : ""}.${o.tracking_number ? ` Tracking number: ${o.tracking_number}.` : ""}`, (await notices(o)).faulty],
    o.tracking_url ? { label: "Track your parcel", href: o.tracking_url } : view(o));
