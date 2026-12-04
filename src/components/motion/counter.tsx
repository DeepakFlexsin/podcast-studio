"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/** Counts up from 0 to `to` when scrolled into view. */
export function Counter({ to, suffix = "", prefix = "", duration = 1.8 }: {
  to: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    const format = (v: number) => `${prefix}${Math.round(v).toLocaleString("en-IN")}${suffix}`;
    if (reduce) {
      el.textContent = format(to);
      return;
    }
    const controls = animate(0, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = format(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, to, prefix, suffix, duration]);

  // Server-rendered value is the final number, so no layout shift & good for SEO.
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {to.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}
