"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Play } from "lucide-react";
import { useSettings } from "@/components/providers/settings-provider";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Magnetic } from "@/components/motion/magnetic";
import { HeroVisual } from "@/components/three/hero-visual";
import { introDelay } from "@/lib/intro";
import { CyclingLabel } from "@/components/layout/cycling-label";

gsap.registerPlugin(useGSAP, SplitText, ScrollTrigger);

/**
 * Signature hero. GSAP timeline:
 * badge drops in → headline lines rise from masks → copy + CTAs fade up →
 * on scroll the content drifts up and fades (scrubbed).
 */
export function Hero() {
  const { city, pageHeadings } = useSettings();
  const h = pageHeadings.home ?? {};
  const title = h.title || "Creators & celebrities for your brand.";
  const outro = h.outro || (h.title ? "" : "Software & edits that scale.");
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create("[data-hero-title]", { type: "lines", mask: "lines", linesClass: "line" });
        gsap.set("[data-hero-intro]", { autoAlpha: 1 });

        const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: introDelay(0) });
        tl.from("[data-hero-badge]", { y: -20, autoAlpha: 0, duration: 0.8 })
          .from(split.lines, { yPercent: 110, duration: 1.2, stagger: 0.09 }, "-=0.5")
          .from("[data-hero-fade]", { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08 }, "-=0.8")
          .from("[data-hero-visual]", { autoAlpha: 0, scale: 1.08, duration: 2, ease: "power2.out" }, 0.2);

        // Scroll-out: content lifts and fades as the next section arrives.
        gsap.to("[data-hero-content]", {
          yPercent: -18,
          autoAlpha: 0.15,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 },
        });

        return () => split.revert();
      });

      // Reduced motion: show everything immediately.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set("[data-hero-intro]", { autoAlpha: 1 });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pt-28 pb-20"
      aria-labelledby="hero-title"
    >
      {/* Background: radial glow + 3D signal wave. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute -top-1/3 left-1/2 h-[80vh] w-[120vw] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] opacity-90" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg to-transparent" />
      </div>
      <div data-hero-intro data-hero-visual className="absolute inset-0 -z-10">
        <HeroVisual />
      </div>

      <Container data-hero-content className="relative">
        <p
          data-hero-intro
          data-hero-badge
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-bg-elevated/70 px-3 py-1.5 text-xs font-medium text-fg-muted backdrop-blur"
        >
          <span aria-hidden className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          {h.eyebrow || "Talent & creator studio"}
          {city && ` · ${city}`}
        </p>

        <h1
          id="hero-title"
          data-hero-intro
          data-hero-title
          className="max-w-5xl text-[clamp(2.75rem,8vw,7.5rem)] font-semibold leading-[0.92]"
        >
          {title}
          {outro && (
            <>
              {" "}
              <span className="text-accent">{outro}</span>
            </>
          )}
        </h1>

        <p data-hero-intro data-hero-fade className="mt-8 max-w-2xl text-lg leading-relaxed text-fg-muted sm:text-xl">
          {h.lede ||
            "We connect brands with the right creators, influencers and celebrities for campaigns, launches and events. We also build the software and edit the videos that make those campaigns land."}
        </p>

        <div data-hero-intro data-hero-fade className="mt-10 flex flex-wrap items-center gap-3">
          <Magnetic>
            <ButtonLink href="/talent" size="lg">
              Work with <CyclingLabel />
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </ButtonLink>
          </Magnetic>
          <Magnetic>
            <ButtonLink href="/services#software" size="lg" variant="secondary">
              Build software
            </ButtonLink>
          </Magnetic>
          <Magnetic>
            <ButtonLink href="/editing" size="lg" variant="secondary">
              Watch our edits
            </ButtonLink>
          </Magnetic>
          <Link
            href="/work"
            className="ml-1 inline-flex items-center gap-3 rounded-full py-2 pr-3 text-sm font-medium text-fg-muted transition-colors hover:text-fg"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border">
              <Play className="h-4 w-4 translate-x-[1px]" aria-hidden />
            </span>
            See our work
          </Link>
        </div>

        <ul
          data-hero-intro
          data-hero-fade
          className="mt-16 flex flex-wrap gap-x-8 gap-y-3 text-sm text-fg-muted"
          aria-label="Highlights"
        >
          {["Consent-first talent roster", "Celebrities, athletes & creators", "Senior engineers only", "Reels & YouTube editing"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <span aria-hidden className="h-1 w-1 rounded-full bg-accent" />
              {t}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
