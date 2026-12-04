"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { process } from "@/content/home";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Desktop: the section pins and the four steps scroll horizontally, with a
 * progress bar that fills as you go. Mobile / reduced motion: plain vertical list
 * (the same DOM, so reading order and SEO are identical).
 */
export function ProcessTimeline() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current;
        if (!el) return;
        const distance = () => el.scrollWidth - el.clientWidth;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance() + window.innerHeight * 0.5}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        tl.to(el, { x: () => -distance(), ease: "none" }, 0).fromTo(
          "[data-process-bar]",
          { scaleX: 0 },
          { scaleX: 1, ease: "none" },
          0,
        );

        // Each card's number lights up as it reaches the centre.
        gsap.utils.toArray<HTMLElement>("[data-process-card]").forEach((card) => {
          gsap.fromTo(
            card.querySelector("[data-process-num]"),
            { color: "var(--fg-muted)" },
            {
              color: "var(--accent)",
              scrollTrigger: {
                trigger: card,
                containerAnimation: tl,
                start: "left 65%",
                end: "left 35%",
                scrub: true,
              },
            },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="process" aria-labelledby="process-title" className="relative overflow-hidden py-24 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-0">
      <Container>
        <SectionHeading
          eyebrow="How it works"
          title={<span id="process-title">From brief to launch in four steps.</span>}
          lede="Same simple process whether you're booking a star or building an app."
        />
        <div aria-hidden className="mt-10 hidden h-px w-full bg-border lg:block">
          <div data-process-bar className="h-px w-full origin-left scale-x-0 bg-accent" />
        </div>
      </Container>

      <Container className="lg:max-w-none lg:px-0">
        <ol
          ref={track}
          className="mt-12 grid gap-4 lg:flex lg:w-full lg:gap-6 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-[20vw]"
        >
          {process.map((p) => (
            <li
              key={p.step}
              data-process-card
              className="grain relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg-elevated p-8 lg:h-[52vh] lg:min-h-[380px] lg:w-[min(40vw,520px)] lg:shrink-0"
            >
              <span data-process-num className="font-display text-7xl font-semibold text-accent lg:text-9xl lg:text-fg-muted">
                {p.step}
              </span>
              <div className="mt-10">
                <h3 className="text-2xl font-semibold sm:text-3xl">{p.title}</h3>
                <p className="mt-3 max-w-sm text-fg-muted">{p.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
