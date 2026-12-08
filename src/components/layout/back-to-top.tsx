"use client";

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { ArrowUp } from "lucide-react";
import { useState } from "react";
import { useSettings } from "@/components/providers/settings-provider";
import { waLink } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

type LenisLike = { scrollTo: (target: number, opts?: { duration?: number; easing?: (t: number) => number }) => void };

/**
 * Floating "back to top" button with a ring that fills as you scroll.
 * Appears after the first screen; sits above the WhatsApp button when that is shown.
 */
export function BackToTop() {
  const settings = useSettings();
  const reduce = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const [show, setShow] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setShow(y > window.innerHeight * 0.8));

  const toTop = () => {
    const lenis = (window as Window & { __lenis?: LenisLike }).__lenis;
    if (lenis && !reduce) lenis.scrollTo(0, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          onClick={toTop}
          aria-label="Back to top"
          initial={{ opacity: 0, scale: 0.6, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 12 }}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 380, damping: 26 }}
          className={cn(
            "group fixed right-6 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-border bg-bg-elevated/80 text-fg shadow-lg shadow-black/10 backdrop-blur",
            waLink(settings) ? "bottom-[5.75rem]" : "bottom-6",
          )}
        >
          <svg aria-hidden viewBox="0 0 48 48" className="absolute inset-0 h-full w-full -rotate-90">
            <motion.circle cx="24" cy="24" r="22" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" style={{ pathLength: progress }} />
          </svg>
          <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
