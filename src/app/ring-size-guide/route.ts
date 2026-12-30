import { getContent } from "@/lib/content";
import { isPdf, mediaUrl } from "@/lib/media";
/** Serves the uploaded PDF from this site, so it can be shown inside the sizing panel. next.config.ts allows this one address to be framed here. */
export async function GET() {
  const { ring_guide: g } = await getContent();
  if (!isPdf(g.file)) return new Response("The sizing guide is not available yet.", { status: 404 });
  const file = await fetch(mediaUrl(g.file));
  if (!file.ok || !file.body) return new Response("The sizing guide could not be opened. Please try again.", { status: 502 });
  return new Response(file.body, { headers: { "Content-Type": "application/pdf", "Content-Disposition": 'inline; filename="ummigold-ring-size-guide.pdf"', "Cache-Control": "public, max-age=300" } });
}
