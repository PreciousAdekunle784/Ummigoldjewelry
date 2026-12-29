const digits = (currency: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;

/** Formats minor units (cents). Whole amounts drop the decimals: $1,240 rather than $1,240.00. */
export function formatMoney(minor: number, currency = "USD") {
  const d = digits(currency);
  const value = minor / 10 ** d;
  const whole = Number.isInteger(value);
  return new Intl.NumberFormat("en-US", {
    style: "currency", currency, currencyDisplay: "narrowSymbol",
    minimumFractionDigits: whole ? 0 : d, maximumFractionDigits: whole ? 0 : d,
  }).format(value);
}
export const toMinor = (major: number, currency = "USD") => Math.round(major * 10 ** digits(currency));
export const toMajor = (minor: number, currency = "USD") => minor / 10 ** digits(currency);
