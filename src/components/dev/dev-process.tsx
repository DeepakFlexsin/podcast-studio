"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { Compass, PenTool, Code2, Rocket } from "lucide-react";

const STEPS = [
  { Icon: Compass, when: "Day 1", title: "Free scope call", body: "Tell us the idea. We map features, timeline and a fixed quote within 24 hours. No commitment." },
  { Icon: PenTool, when: "Week 1", title: "Clickable design", body: "See and click through your product before a single line of code. Change anything for free." },
  { Icon: Code2, when: "Weeks 2+", title: "Build in sprints", body: "Two-week sprints with a live demo link every week. You always know exactly where things stand." },
  { Icon: Rocket, when: "Launch", title: "Ship & grow", body: "We launch, monitor and keep improving. Hosting, fixes and new features whenever you need them." },
];

/** Four steps on a vertical line that fills as you scroll (static for reduced motion). */
export function DevProcess() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <ol ref={ref} className="relative mx-auto max-w-3xl">
      <span aria-hidden className="absolute bottom-6 left-6 top-6 w-px bg-border sm:left-8" />
      <motion.span aria-hidden style={{ scaleY: fill }} className="absolute bottom-6 left-6 top-6 w-px origin-top bg-accent sm:left-8" />
      {STEPS.map(({ Icon, when, title, body }, i) => (
        <motion.li
          key={title}
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, delay: 0.05 * i, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex gap-5 pb-12 last:pb-0 sm:gap-8"
        >
          <motion.span
            initial={{ scale: 0.6, backgroundColor: "var(--bg-elevated)", color: "var(--fg)" }}
            whileInView={{ scale: 1, backgroundColor: "var(--color-accent)", color: "#ffffff" }}
            viewport={{ once: false, margin: "-45% 0px -45% 0px" }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-border text-fg shadow-lg sm:h-16 sm:w-16"
          >
            <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden />
          </motion.span>
          <div className="min-w-0 pt-1 sm:pt-3">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">{when}</p>
            <h3 className="mt-1 text-xl font-semibold sm:text-2xl">{title}</h3>
            <p className="mt-2 max-w-xl leading-relaxed text-fg-muted">{body}</p>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
