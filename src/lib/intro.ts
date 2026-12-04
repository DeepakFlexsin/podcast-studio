/** Seconds hero animations should wait so they play *after* the first-visit intro curtain. */
export function introDelay(base = 0.15) {
  if (typeof document === "undefined") return base;
  return document.documentElement.classList.contains("intro") ? 2.6 : base;
}
