import { requireAdmin } from "@/lib/guard";
export async function GET() {
  const db = await requireAdmin(), rows: { email: string; created_at: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("newsletter_subscribers").select("*").order("created_at").range(from, from + 999);
    if (error) return new Response("The list could not be loaded", { status: 500 });
    rows.push(...data);
    if (data.length < 1000) break;
  }
  // a leading = + - or @ would run as a formula in a spreadsheet
  const cell = (s: string) => `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
  return new Response(["email,joined", ...rows.map((r) => `${cell(r.email)},${r.created_at}`)].join("\n"), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="ummigold-newsletter.csv"' } });
}
