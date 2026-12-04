"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import { introDelay } from "@/lib/intro";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * Heading whose characters flip up out of word masks in 3D, like the
 * /editing hero. `onLoad` plays immediately (page titles); otherwise it
 * plays when scrolled into view. Text stays readable without JS.
 */
export function SplitHeading({
  as: Tag = "h2",
  id,
  className,
  children,
  onLoad = false,
  eyebrow,
  lede,
  align = "left",
  wrapperClassName,
}: {
  as?: "h1" | "h2" | "h3" | "p";
  id?: string;
  className?: string;
  children: ReactNode;
  onLoad?: boolean;
  eyebrow?: string;
  lede?: ReactNode;
  align?: "left" | "center";
  wrapperClassName?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create("[data-sh-title]", { type: "chars,words", mask: "words" });
        const trigger = onLoad ? undefined : { trigger: root.current, start: "top 82%", once: true };
        const el = root.current!;
        const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: onLoad ? introDelay() : 0, scrollTrigger: trigger });
        // Only animate the parts this heading actually has (avoids GSAP "target not found" warnings).
        if (el.querySelector("[data-sh-eyebrow]")) tl.from("[data-sh-eyebrow]", { y: 14, autoAlpha: 0, duration: 0.7 });
        tl.from(split.chars, { yPercent: 120, rotateX: -80, transformOrigin: "50% 100%", duration: 1.1, stagger: 0.014 }, tl.duration() ? "-=0.45" : 0);
        if (el.querySelector("[data-sh-lede]")) tl.from("[data-sh-lede]", { y: 18, autoAlpha: 0, duration: 0.9 }, "-=0.8");
        return () => split.revert();
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={cn("max-w-3xl", align === "center" && "mx-auto text-center", wrapperClassName)}>
      {eyebrow && (
        <p data-sh-eyebrow className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
          {eyebrow}
        </p>
      )}
      <Tag id={id} data-sh-title className={cn("[perspective:600px]", className ?? "text-4xl font-semibold leading-[1.02] sm:text-5xl md:text-6xl")}>
        {children}
      </Tag>
      {lede && (
        <p data-sh-lede className="mt-5 text-lg leading-relaxed text-fg-muted">
          {lede}
        </p>
      )}
    </div>
  );
}
