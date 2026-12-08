"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useInView,
  useVelocity,
  wrap,
} from "motion/react";
import { useRef } from "react";

function Row({ words, baseSpeed, outline, active }: { words: string[]; baseSpeed: number; outline?: boolean; active: boolean }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  // Scrolling harder makes the band race; scrolling up flips its direction.
  const factor = useTransform(velocity, [-2500, 0, 2500], [-6, 0, 6], { clamp: false });
  const skew = useTransform(velocity, [-2500, 2500], [12, -12]);
  const dir = useRef(1);
  const pos = useTransform(x, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    // Skip work while off-screen; clamp delta so a backgrounded tab doesn't jump on return.
    if (reduce || !active) return;
    delta = Math.min(delta, 64);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    const move = dir.current * baseSpeed * (delta / 1000) * (1 + Math.abs(f));
    x.set(x.get() + move);
  });

  const line = (
    <span className="flex shrink-0 items-center">
      {words.map((w, i) => (
        <span key={i} className="flex items-center">
          <span
            className={
              outline
                ? "px-6 text-transparent [-webkit-text-stroke:1.5px_var(--fg)] transition-colors duration-500 hover:text-accent hover:[-webkit-text-stroke-color:var(--accent)]"
                : "px-6"
            }
          >
            {w}
          </span>
          <span aria-hidden className="inline-block h-[0.35em] w-[0.35em] rotate-45 bg-accent" />
        </span>
      ))}
    </span>
  );

  return (
    <motion.div style={{ x: pos, skewX: reduce ? 0 : skew }} className="flex w-max whitespace-nowrap will-change-transform">
      {line}
      {line}
    </motion.div>
  );
}

/**
 * Two bands of giant words that scroll in opposite directions. Their speed,
 * direction and skew follow how fast (and which way) you scroll.
 */
export function VelocityMarquee({ top, bottom, label }: { top: string[]; bottom: string[]; label: string }) {
  const ref = useRef<HTMLElement>(null);
  const active = useInView(ref, { margin: "200px 0px" });
  return (
    <section ref={ref} aria-label={label} className="relative overflow-hidden border-y border-border py-10 sm:py-14">
      <p className="sr-only">{[...top, ...bottom].join(", ")}</p>
      <div aria-hidden className="flex flex-col gap-2 font-display text-[clamp(3rem,9vw,8.5rem)] font-semibold uppercase leading-[0.95] tracking-tight">
        <Row words={top} baseSpeed={-2} active={active} />
        <Row words={bottom} baseSpeed={2} outline active={active} />
      </div>
    </section>
  );
}
