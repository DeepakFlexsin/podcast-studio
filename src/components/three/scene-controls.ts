/** Shared, mutable state GSAP writes and the 3D scenes read every frame (no re-renders). */
export type SceneControls = {
  /** 0 → 1 scroll progress through the hero. */
  progress: number;
  /** false while the hero is off-screen: the frame loop idles. */
  active: boolean;
};

/** Phones / low-power devices get fewer points and a 1x pixel ratio. */
export function isLiteDevice() {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  return (
    window.innerWidth < 768 ||
    window.matchMedia("(pointer: coarse)").matches ||
    (nav.hardwareConcurrency ?? 8) < 6 ||
    (nav.deviceMemory ?? 8) < 6
  );
}
