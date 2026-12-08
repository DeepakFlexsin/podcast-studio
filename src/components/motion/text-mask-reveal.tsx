"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowDown } from "lucide-react";
import { MediaImage } from "@/components/shared/media-image";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * The /editing showreel trick for images: a picture shows only *through*
 * giant letters (black overlay + mix-blend-multiply). On scroll the letters
 * zoom until the image fills the screen, then the copy rises in.
 * Reduced motion: static, no pin.
 */
export function TextMaskReveal({ lines, image, accent, label, children, titleId, title }: {
  /** Big masked words, one per line. */
  lines: string[];
  image: string | null;
  accent?: string;
  label?: string;
  /** Copy revealed once the image fills the screen. */
  children: ReactNode;
  titleId: string;
  /** Screen-reader title for the section. */
  title: string;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 } })
          .to("[data-tm-text]", { scale: 26, ease: "power2.in", duration: 1 }, 0)
          .fromTo("[data-tm-img]", { scale: 1.25 }, { scale: 1, ease: "none", duration: 1 }, 0)
          .to("[data-tm-mask]", { opacity: 0, ease: "none", duration: 0.25 }, 0.75)
          .fromTo("[data-tm-after]", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.25 }, 0.8)
          .to("[data-tm-hint]", { autoAlpha: 0, duration: 0.1 }, 0);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby={titleId} className="relative h-[240vh] motion-reduce:h-auto">
      <h2 id={titleId} className="sr-only">
        {title}
      </h2>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-bg motion-reduce:relative">
        <div data-tm-img className="absolute inset-0">
          <MediaImage src={image} alt="" label={label} accent={accent} sizes="100vw" className="absolute inset-0" />
        </div>
        <div data-tm-mask aria-hidden className="absolute inset-0 flex items-center justify-center bg-bg mix-blend-screen dark:bg-black dark:mix-blend-multiply">
          <p
            data-tm-text
            className="text-center font-display text-[clamp(4rem,19vw,20rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.06em] text-black will-change-transform dark:text-white [transform-origin:50%_48%]"
          >
            {lines.map((l, i) => (
              <span key={i} className="block">
                {l}
              </span>
            ))}
          </p>
        </div>

        <p data-tm-hint aria-hidden className="absolute inset-x-0 bottom-8 flex items-center justify-center gap-2 text-sm text-fg-muted motion-reduce:hidden">
          Scroll <ArrowDown className="h-4 w-4 animate-bounce" />
        </p>

        <div
          data-tm-after
          className="invisible absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,var(--bg)_0%,color-mix(in_oklab,var(--bg)_88%,transparent)_45%,color-mix(in_oklab,var(--bg)_55%,transparent)_70%,transparent_100%)] px-5 pb-12 pt-56 text-fg motion-reduce:visible sm:px-8"
        >
          <div className="mx-auto max-w-7xl">{children}</div>
        </div>
      </div>
    </section>
  );
}
