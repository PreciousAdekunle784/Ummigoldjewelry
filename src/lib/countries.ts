// ISO codes; names come from the browser's own Intl data.
const codes = "AE AT AU BE BH BR CA CH CI CM CN CY CZ DE DK EE EG ES FI FR GB GH GR HK HR HU IE IL IN IS IT JM JO JP KE KR KW LT LU LV MA MT MX MY NG NL NO NZ OM PL PT QA RO RW SA SE SG SI SK SN TH TR TT TZ UG US ZA".split(" ");
const names = new Intl.DisplayNames(["en"], { type: "region" });
export const countryName = (c: string) => { try { return names.of(c) ?? c; } catch { return c; } };
export const countries = codes.map((code) => ({ code, name: countryName(code) })).sort((a, b) => a.name.localeCompare(b.name));
export const isCountry = (c: string) => codes.includes(c);
