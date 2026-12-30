import type { Tables } from "./database.types";

/**
 * Product specifications in one place. Which fields exist (spec_fields), which purities are sold (gold_purities) and
 * which fields a department uses (collections.spec_keys) are all rows the owner edits, so nothing here lists them.
 * Four built-in fields have their own product column; every other field is kept in products.attributes under its key.
 */
export type SpecField = Tables<"spec_fields">;
export type Purity = Tables<"gold_purities">;
export type SpecSource = { purities?: string[] | null; metal?: string | null; diamond_carat?: number | null; weight_grams?: number | null; attributes?: unknown };

export const COLUMN: Record<string, "purities" | "metal" | "diamond_carat" | "weight_grams"> = { purity: "purities", material: "metal", diamond_carat: "diamond_carat", weight_grams: "weight_grams" };

/** The raw values a product has for a field. Only purity can have more than one. */
export function specValues(p: SpecSource, key: string): string[] {
  const column = COLUMN[key];
  if (column === "purities") return p.purities ?? [];
  const v = column ? p[column] : (p.attributes as Record<string, unknown> | null)?.[key];
  return v == null || v === "" ? [] : [String(v)];
}
/** Diamond weight always reads as 0.50 ct, so it cannot be mistaken for a purity such as 18K. */
export function specText(f: Pick<SpecField, "key" | "type" | "unit">, value: string) {
  const n = Number(value);
  const text = f.key === "diamond_carat" && Number.isFinite(n) ? n.toFixed(Math.max(2, (String(n).split(".")[1] ?? "").length)) : value;
  return f.unit ? `${text} ${f.unit}` : text;
}
export const fieldsFor = (keys: string[] | null | undefined, fields: SpecField[]) => fields.filter((f) => keys?.includes(f.key));

const softer = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** The line under a product name: "18K yellow gold", "Calf leather", or the category when nothing is recorded. */
export function materialLine(p: SpecSource, otherwise?: string | null) {
  const gold = p.purities?.join(", ");
  if (gold) return p.metal ? `${gold} ${softer(p.metal)}` : `${gold} gold`;
  return p.metal || otherwise || "";
}
