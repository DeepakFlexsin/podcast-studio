"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowUpRight, Clapperboard, Code2 } from "lucide-react";
import { useSettings } from "@/components/providers/settings-provider";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Magnetic } from "@/components/motion/magnetic";
import { introDelay } from "@/lib/intro";
import { stats } from "@/content/home";
import { HostStudioCard, type HeroHost } from "./host-studio-card";

gsap.registerPlugin(useGSAP, SplitText, ScrollTrigger);

const STEPS = ["Tell us about your show", "Get a shortlist in 48h", "Start recording"];

const ALSO = [
  { href: "/services#software", Icon: Code2, label: "Software development" },
  { href: "/editing", Icon: Clapperboard, label: "Video editing" },
];

/**
 * Home hero. Left: one clear promise (we provide podcast hosts), one main CTA,
 * a 3-step how-it-works line, and the secondary services as small links.
 * Right: an animated "on air" studio card cycling through real hosts.
 */
export function Hero({ hosts }: { hosts: HeroHost[] }) {
  const { city, pageHeadings } = useSettings();
  const h = pageHeadings.home ?? {};
  const title = h.title || "We provide the podcast host.";
  const outro = h.outro || (h.title ? "" : "You own the show.");
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create("[data-hero-title]", { type: "lines", mask: "lines", linesClass: "line" });
        gsap.set("[data-hero-intro]", { autoAlpha: 1 });

        const tl = gsap.timeline({ defaults: { ease: "expo.out" }, delay: introDelay(0) });
        tl.from("[data-hero-badge]", { y: -20, autoAlpha: 0, duration: 0.8 })
          .from(split.lines, { yPercent: 110, duration: 1.2, stagger: 0.1 }, "-=0.5")
          .from("[data-hero-fade]", { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, "-=0.8")
          .from("[data-hero-step]", { x: -12, autoAlpha: 0, duration: 0.6, stagger: 0.12 }, "-=0.6")
          .from("[data-hero-card]", { y: 60, rotate: 3, scale: 0.94, autoAlpha: 0, duration: 1.4 }, 0.35);

        // Scroll-out: copy and card drift apart as the next section arrives.
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 };
        gsap.to("[data-hero-copy]", { yPercent: -14, autoAlpha: 0.2, ease: "none", scrollTrigger: st });
        gsap.to("[data-hero-card]", { yPercent: -6, ease: "none", scrollTrigger: st });

        return () => split.revert();
      });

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
      {/* Background: soft glow + faint dotted grid. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute -top-1/3 left-1/2 h-[80vh] w-[120vw] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] opacity-80" />
        <div className="absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg to-transparent" />
      </div>

      <Container className="grid items-center gap-16 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
        <div data-hero-copy>
          <p
            data-hero-intro
            data-hero-badge
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-border bg-bg-elevated/70 px-3 py-1.5 text-xs font-medium text-fg-muted backdrop-blur"
          >
            <span aria-hidden className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            {h.eyebrow || "Podcast host agency"}
            {city && ` · ${city}`}
          </p>

          <h1
            id="hero-title"
            data-hero-intro
            data-hero-title
            className="max-w-2xl text-[clamp(2.4rem,5vw,4.75rem)] font-semibold leading-[0.95]"
          >
            {title}
            {outro && (
              <>
                {" "}
                <span className="text-accent">{outro}</span>
              </>
            )}
          </h1>

          <p data-hero-intro data-hero-fade className="mt-6 max-w-xl text-lg leading-relaxed text-fg-muted sm:text-xl">
            {h.lede ||
              "Celebrities, creators and industry experts who host your podcast. We find them, book them and run the recording. You just hit publish."}
          </p>

          <div data-hero-intro data-hero-fade className="mt-9 flex flex-wrap items-center gap-3">
            <Magnetic>
              <ButtonLink href="/talent" size="lg">
                Find your podcast host
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink href="/contact" size="lg" variant="secondary">
                Talk to us
              </ButtonLink>
            </Magnetic>
          </div>

          {/* How it works, in one line */}
          <ol data-hero-intro className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-3 text-sm text-fg-muted" aria-label="How it works">
            {STEPS.map((s, i) => (
              <li key={s} data-hero-step className="flex items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 text-xs font-semibold text-accent">
                  {i + 1}
                </span>
                <span className="font-medium text-fg">{s}</span>
                {i < STEPS.length - 1 && <span aria-hidden className="mx-1 hidden h-px w-6 bg-border sm:block" />}
              </li>
            ))}
          </ol>

          {/* Secondary services: visible, but clearly second. */}
          <div data-hero-intro data-hero-fade className="mt-10 border-t border-border pt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-fg-muted">Also from our team</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ALSO.map(({ href, Icon, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-bg-elevated/60 px-4 text-sm font-medium transition-colors duration-300 hover:border-accent/50 hover:text-accent"
                >
                  <Icon className="h-4 w-4 text-accent" aria-hidden />
                  {label}
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-50 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden />
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div data-hero-intro data-hero-card>
          <HostStudioCard hosts={hosts} total={stats[0]?.to ?? hosts.length} />
        </div>
      </Container>
    </section>
  );
}
