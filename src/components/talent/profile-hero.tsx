"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef, type ReactNode } from "react";
import { MediaImage } from "@/components/shared/media-image";

/** Portrait that wipes open (clip-path) on load and drifts with scroll parallax. */
export function ProfilePortrait({ src, alt, label, accent }: { src: string | null; alt: string; label: string; accent: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  return (
    <motion.div
      ref={ref}
      initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0% round 28px)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0% round 28px)" }}
      transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
      className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)]"
    >
      <motion.div style={reduce ? undefined : { y, scale: 1.15 }} className="absolute inset-0">
        <MediaImage src={src} alt={alt} label={label} accent={accent} priority sizes="(min-width: 1024px) 45vw, 100vw" className="absolute inset-0" />
      </motion.div>
    </motion.div>
  );
}

/** Staggered fade-up for the profile's text column. */
export function StaggerIn({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : "hidden"}
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.3 } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 24 },
        show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
      }}
    >
      {children}
    </motion.div>
  );
}
