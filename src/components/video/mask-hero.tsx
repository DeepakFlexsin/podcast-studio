"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import type { VideoItem } from "./types";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Signature hero: the showreel plays *inside* giant letters (black overlay +
 * mix-blend-multiply). On scroll the letters zoom until the video fills the
 * screen, then the intro copy rises in. Reduced motion: static, no pin.
 */
export function MaskHero({ reel }: { reel: VideoItem | null }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        tl.to("[data-mask-text]", { scale: 28, ease: "power2.in", duration: 1 }, 0)
          .to("[data-mask]", { opacity: 0, ease: "none", duration: 0.25 }, 0.75)
          .fromTo("[data-after]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.25 }, 0.8)
          .to("[data-scroll-hint]", { autoAlpha: 0, duration: 0.1 }, 0);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="showreel-title" className="relative h-[260vh] motion-reduce:h-auto">
      <h2 id="showreel-title" className="sr-only">
        Our showreel
      </h2>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-black motion-reduce:relative">
        {reel?.videoUrl && (
          <video
            src={reel.videoUrl}
            poster={reel.posterUrl ?? undefined}
            autoPlay
            muted
            loop
            playsInline
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        {/* Black overlay, white letters, multiply: the video only shows through the letters. */}
        <div data-mask aria-hidden className="absolute inset-0 flex items-center justify-center bg-black mix-blend-multiply">
          <p
            data-mask-text
            className="text-center font-display text-[clamp(4.5rem,21vw,22rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.06em] text-white will-change-transform [transform-origin:50%_48%]"
          >
            Edits
            <br />
            that hit
          </p>
        </div>

        <p data-scroll-hint aria-hidden className="absolute inset-x-0 bottom-8 flex items-center justify-center gap-2 text-sm text-white/70 motion-reduce:hidden">
          Scroll <ArrowDown className="h-4 w-4 animate-bounce" />
        </p>

        <div data-after className="invisible absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,#000_0%,rgb(0_0_0/0.88)_45%,rgb(0_0_0/0.55)_70%,transparent_100%)] px-5 pb-12 pt-56 text-white motion-reduce:visible sm:px-8">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Video editing</p>
            <p className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-[1] sm:text-6xl">
              Edits that stop the scroll and keep people watching.
            </p>
            <p className="mt-5 max-w-xl text-lg text-white/75">
              Reels, YouTube, ads, podcast clips and motion graphics, cut for retention and delivered fast.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="#edits" size="lg">
                Watch our edits
              </ButtonLink>
              <ButtonLink href="/contact" size="lg" variant="secondary" className="border-white/25 bg-white/10 text-white">
                Send us your footage
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
