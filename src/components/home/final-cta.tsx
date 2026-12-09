"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Magnetic } from "@/components/motion/magnetic";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Giant scroll-scrubbed type rows sliding in opposite directions, then the closing CTA. */
export function FinalCta() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>("[data-cta-row]").forEach((row, i) => {
          gsap.fromTo(
            row,
            { xPercent: i % 2 ? -25 : 0 },
            {
              xPercent: i % 2 ? 0 : -25,
              ease: "none",
              scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.5 },
            },
          );
        });
      });
    },
    { scope: root },
  );

  const rows = ["Find your host · Launch your show ·", "Build · Edit · Ship · Scale ·"];

  return (
    <section ref={root} aria-labelledby="final-cta-title" className="relative overflow-hidden py-24 sm:py-32">
      <div aria-hidden className="pointer-events-none select-none space-y-2">
        {rows.map((r, i) => (
          <div
            key={r}
            data-cta-row
            className={`whitespace-nowrap font-display text-[clamp(3.5rem,11vw,10rem)] leading-none font-semibold tracking-tight ${
              i % 2 ? "text-transparent [-webkit-text-stroke:1.5px_var(--fg-muted)]" : "text-fg/90"
            }`}
          >
            {r} {r}
          </div>
        ))}
      </div>

      <Container className="relative mt-16 flex flex-col items-center text-center">
        <h2 id="final-cta-title" className="max-w-3xl text-4xl font-semibold leading-[1.05] sm:text-6xl">
          Your show&apos;s next host <span className="text-accent">is one message away.</span>
        </h2>
        <p className="mt-5 max-w-xl text-lg text-fg-muted">
          Tell us what you&apos;re planning. You&apos;ll get a shortlist of podcast hosts (or a software or editing plan), with prices, within 24 hours.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Magnetic>
            <ButtonLink href="/talent" size="lg">
              Book a podcast host <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </ButtonLink>
          </Magnetic>
          <Magnetic>
            <ButtonLink href="/contact" size="lg" variant="secondary">
              Start a project
            </ButtonLink>
          </Magnetic>
        </div>
      </Container>
    </section>
  );
}
