/** Images are stored as a path: "/samples/x.webp" ships with the site, anything else lives in Supabase Storage. */
export const mediaUrl = (path: string) =>
  path.startsWith("/") ? path : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${path}`;

export const isPdf = (path?: string | null) => !!path?.toLowerCase().endsWith(".pdf");

/** Sample renderings that stand in until real photography is uploaded. */
export const isSample = (path?: string | null) => !!path?.startsWith("/samples/");
