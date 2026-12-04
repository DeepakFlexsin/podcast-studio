/** Helpers for newline-separated list fields stored as text. */
export const toList = (value: string | null | undefined) =>
  (value ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

/** "3x|Conversion rate" lines → [{ value, label }] */
export const toMetrics = (value: string | null | undefined) =>
  toList(value).map((line) => {
    const [v, ...rest] = line.split("|");
    return { value: v.trim(), label: rest.join("|").trim() };
  });

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** 1250000 → "1.3M", 48200 → "48.2K" */
export function compactNumber(n: number) {
  return new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}
