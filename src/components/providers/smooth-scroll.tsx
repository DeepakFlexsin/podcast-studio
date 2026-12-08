"use client";

import { Suspense, useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type LenisWindow = Window & { __lenis?: Lenis };

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger
 * animations stay perfectly in sync. Skipped for prefers-reduced-motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    // Mobile address-bar show/hide fires resize events; recalculating pins on
    // each one causes jumps and stutter, so ignore those.
    ScrollTrigger.config({ ignoreMobileResize: true });
    // Re-measure once fonts and images have settled so pinned sections line up.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh).catch(() => {});
    window.addEventListener("load", refresh, { once: true });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => window.removeEventListener("load", refresh);
    }

    const lenis = new Lenis({
      // Exponential smoothing feels more natural than a fixed duration.
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
      // Smooth-scroll in-page #anchor links, offset for the fixed navbar.
      anchors: { offset: -96 },
    });
    // Exposed so modals (e.g. the video lightbox) can pause page scrolling.
    (window as LenisWindow).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener("load", refresh);
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete (window as LenisWindow).__lenis;
    };
  }, []);

  // Pathname is request-time data, so it reads inside its own Suspense boundary.
  return (
    <Suspense fallback={null}>
      <RouteChange />
    </Suspense>
  );
}

/** New page: jump to top (unless there's a #hash) and re-measure scroll triggers. */
function RouteChange() {
  const pathname = usePathname();
  useEffect(() => {
    const lenis = (window as LenisWindow).__lenis;
    if (!window.location.hash) lenis?.scrollTo(0, { immediate: true, force: true });
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}

/** Pause / resume page scrolling (Lenis + native) while a modal is open. */
export function lockScroll(locked: boolean) {
  const lenis = (window as LenisWindow).__lenis;
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = locked ? "hidden" : "";
}
