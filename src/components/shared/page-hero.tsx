"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { Container } from "@/components/ui/container";

gsap.registerPlugin(useGSAP, SplitText);

/** Inner-page header: eyebrow + title whose words rise out of masks (GSAP SplitText). */
export function PageHero({ eyebrow, title, lede, children }: {
  eyebrow: string;
  title: string;
  lede?: string;
  children?: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create("[data-ph-title]", { type: "words", mask: "words" });
        gsap.set("[data-hero-intro]", { autoAlpha: 1 });
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from("[data-ph-eyebrow]", { y: 16, autoAlpha: 0, duration: 0.7 })
          .from(split.words, { yPercent: 120, rotate: 4, duration: 1.1, stagger: 0.04 }, "-=0.4")
          .from("[data-ph-fade]", { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, "-=0.8");
        return () => split.revert();
      });
      mm.add("(prefers-reduced-motion: reduce)", () => gsap.set("[data-hero-intro]", { autoAlpha: 1 }));
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden pt-40 pb-16 sm:pt-48 sm:pb-20">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-48 left-1/2 -z-10 h-[520px] w-[1000px] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,var(--accent-soft),transparent)]"
      />
      <Container>
        <p data-hero-intro data-ph-eyebrow className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
          {eyebrow}
        </p>
        <h1 data-hero-intro data-ph-title className="max-w-5xl text-[clamp(2.75rem,7vw,6.5rem)] font-semibold leading-[0.95]">
          {title}
        </h1>
        {lede && (
          <p data-hero-intro data-ph-fade className="mt-8 max-w-2xl text-lg leading-relaxed text-fg-muted sm:text-xl">
            {lede}
          </p>
        )}
        {children && (
          <div data-hero-intro data-ph-fade className="mt-10">
            {children}
          </div>
        )}
      </Container>
    </section>
  );
}
