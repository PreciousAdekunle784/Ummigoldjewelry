import "server-only";
import type { requireAdmin } from "./guard";
import type { Resource } from "./admin-resources";

export const ownRows = (r: Resource) => Object.fromEntries(Object.entries(r.fixed ?? {}).filter(([, v]) => v !== null)) as Record<string, string>;
/** The options for fields that point at other records. */
export async function getChoices(r: Resource, db: Awaited<ReturnType<typeof requireAdmin>>, self?: string): Promise<Record<string, [string, string][]>> {
  if (!r.fields.some((f) => f.type === "reference" || f.type === "multi")) return {};
  const [parents, specs] = await Promise.all([db.from("collections").select("id, name").eq("kind", "category").is("parent_id", null).order("position"), db.from("spec_fields").select("key, label").order("position")]);
  return { parent_id: (parents.data ?? []).filter((p) => p.id !== self).map((p) => [p.id, p.name]), spec_keys: (specs.data ?? []).map((s) => [s.key, s.label]) };
}
