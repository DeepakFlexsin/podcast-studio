"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MediaImage } from "@/components/shared/media-image";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Case-study cover: starts as an inset rounded frame and expands to full-bleed as you scroll. */
export function CoverExpand({ src, alt, label, accent }: { src: string | null; alt: string; label: string; accent: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-cover]",
          { clipPath: "inset(0% 8% 0% 8% round 32px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 10%", scrub: 0.6 },
          },
        );
        gsap.fromTo(
          "[data-cover-img]",
          { scale: 1.25 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative">
      <div data-cover className="relative aspect-[16/9] overflow-hidden [clip-path:inset(0%_4%_0%_4%_round_24px)] motion-reduce:[clip-path:none]">
        <div data-cover-img className="absolute inset-0">
          <MediaImage src={src} alt={alt} label={label} accent={accent} priority sizes="100vw" className="absolute inset-0" />
        </div>
      </div>
    </div>
  );
}
