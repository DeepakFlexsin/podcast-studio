"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { MediaImage } from "@/components/shared/media-image";
import { cn } from "@/lib/utils";

/** Gallery image whose content drifts slower than the page (Motion scroll-linked). */
export function ParallaxImage({ src, alt, accent, className }: { src: string; alt: string; accent: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  return (
    <div ref={ref} className={cn("relative overflow-hidden rounded-[var(--radius-card)] border border-border", className)}>
      <motion.div style={reduce ? undefined : { y, scale: 1.22 }} className="absolute inset-0">
        <MediaImage src={src} alt={alt} accent={accent} sizes="(min-width: 768px) 50vw, 100vw" className="absolute inset-0" />
      </motion.div>
    </div>
  );
}
