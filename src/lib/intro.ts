/**
 * Seconds hero animations should wait so they play *after* intros:
 * the first-visit curtain (`html.intro`) and/or a page opener (`html.page-intro`).
 */
export function introDelay(base = 0.15) {
  if (typeof document === "undefined") return base;
  const c = document.documentElement.classList;
  const curtain = c.contains("intro") ? 2.6 : 0;
  // Page openers start as the curtain opens (1.9s) and hand over after ~3.5s (talent podcast opener).
  const page = c.contains("page-intro") ? (curtain ? 1.9 : 0) + 3.5 : 0;
  return Math.max(curtain, page) || base;
}
