"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Clapperboard, Code2, Mic } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings } from "@/components/providers/settings-provider";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Magnetic } from "@/components/motion/magnetic";
import { introDelay } from "@/lib/intro";
import { stats } from "@/content/home";
import { HostStudioCard, type HeroHost } from "./host-studio-card";

gsap.registerPlugin(useGSAP, SplitText, ScrollTrigger);

const STEPS = ["Tell us about your show", "Get a shortlist in 48h", "Start recording"];

/** The three things we sell, shown first so nobody has to scroll to find out. */
const SERVICES = [
  {
    href: "/talent",
    Icon: Mic,
    title: "Podcast hosts",
    short: `${stats[0]?.to ?? 120}+ creators`,
    desc: "Celebrities, creators & experts to host your show.",
    main: true,
  },
  { href: "/development", Icon: Code2, title: "Software development", short: "Web & mobile apps", desc: "Websites, apps and tools, built end to end." },
  { href: "/editing", Icon: Clapperboard, title: "Video editing", short: "Reels & long-form", desc: "Podcast cuts, reels and shorts that get watched." },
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
          .from("[data-hero-service]", { y: 28, scale: 0.96, autoAlpha: 0, duration: 0.9, stagger: 0.1 }, "-=0.9")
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
      className="relative isolate flex items-center overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20 lg:min-h-[100svh]"
      aria-labelledby="hero-title"
    >
      {/* Background: soft glow + faint dotted grid. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute -top-1/3 left-1/2 h-[80vh] w-[120vw] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] opacity-80" />
        <div className="absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg to-transparent" />
      </div>

      <Container className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
        <div data-hero-copy className="min-w-0">
          <p
            data-hero-intro
            data-hero-badge
            className="mb-5 inline-flex items-center gap-2 rounded-full sm:mb-7 border border-border bg-bg-elevated/70 px-3 py-1.5 text-xs font-medium text-fg-muted backdrop-blur"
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

          <p data-hero-intro data-hero-fade className="mt-5 max-w-xl text-base leading-relaxed text-fg-muted sm:mt-6 sm:text-xl">
            {h.lede ||
              "Celebrities, creators and industry experts who host your podcast. We find them, book them and run the recording. You just hit publish."}
          </p>

          {/* What we sell: all three services, up front. */}
          <nav data-hero-intro aria-label="Our services" className="mt-7 sm:mt-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-fg-muted">What we do</p>
            <ul className="mt-3 grid grid-cols-3 gap-2.5 sm:gap-3">
              {SERVICES.map(({ href, Icon, title: label, short, desc, main }) => (
                <li key={href} data-hero-service className="min-w-0">
                  <Link
                    href={href}
                    className={cn(
                      "group relative flex h-full min-h-36 flex-col overflow-hidden rounded-2xl border p-3 transition-[border-color,transform,background-color] duration-300 active:scale-[0.97] sm:min-h-44 sm:rounded-3xl sm:p-5",
                      main
                        ? "border-accent/50 bg-accent/10 hover:border-accent"
                        : "border-border bg-bg-elevated/70 backdrop-blur hover:border-accent/50",
                    )}
                  >
                    <span
                      aria-hidden
                      className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />
                    <span
                      className={cn(
                        "relative flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-rotate-6 group-hover:scale-110 sm:h-12 sm:w-12 sm:rounded-2xl",
                        main ? "bg-accent text-accent-fg shadow-lg shadow-accent/30" : "bg-accent/10 text-accent",
                      )}
                    >
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden />
                    </span>
                    <span className="relative mt-3 text-[13px] font-semibold leading-tight text-fg sm:mt-4 sm:text-base">{label}</span>
                    <span className="relative mt-1 text-[11px] leading-snug text-fg-muted sm:hidden">{short}</span>
                    <span className="relative mt-1 hidden text-sm leading-snug text-fg-muted sm:block">{desc}</span>
                    <span className="relative mt-auto inline-flex items-center gap-1 pt-3 text-[11px] font-semibold text-accent sm:text-sm">
                      Explore
                      <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1 sm:h-4 sm:w-4" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div data-hero-intro data-hero-fade className="mt-8 flex flex-wrap items-center gap-3 sm:mt-9">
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
          <ol data-hero-intro className="mt-8 hidden flex-wrap items-center sm:flex gap-x-2 gap-y-3 text-sm text-fg-muted" aria-label="How it works">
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
        </div>

        <div data-hero-intro data-hero-card>
          <HostStudioCard hosts={hosts} total={stats[0]?.to ?? hosts.length} />
        </div>
      </Container>
    </section>
  );
}
