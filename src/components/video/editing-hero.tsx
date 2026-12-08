"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ArrowDown, Hand } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { useLightbox } from "./lightbox";
import type { VideoItem } from "./types";
import type { RingControls } from "@/components/three/video-ring-scene";
import { introDelay } from "@/lib/intro";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// three.js only loads where it will render.
const VideoRingScene = dynamic(() => import("@/components/three/video-ring-scene"), { ssr: false });

function canRender3D() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Poster wall used before/without WebGL: three columns drifting in opposite directions. */
function PosterWall({ items }: { items: VideoItem[] }) {
  const posters = items.filter((v) => v.posterUrl);
  if (!posters.length) return null;
  const cols = [0, 1, 2].map((c) => posters.filter((_, i) => i % 3 === c).concat(posters.filter((_, i) => i % 3 !== c)).slice(0, 5));
  return (
    <div aria-hidden className="absolute inset-0 grid grid-cols-3 gap-3 overflow-hidden px-3 opacity-45 [mask-image:linear-gradient(to_bottom,transparent,#000_20%,#000_75%,transparent)]">
      {cols.map((col, c) => (
        <div key={c} className={`flex flex-col gap-3 ${c % 2 ? "animate-[drift-down_40s_linear_infinite]" : "animate-[drift-up_40s_linear_infinite]"} motion-reduce:animate-none`}>
          {[...col, ...col].map((v, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={v.posterUrl!} alt="" className="w-full rounded-2xl object-cover" loading="lazy" />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * /editing hero: the actual edits play on a 3D ring (React Three Fiber).
 * Drag to spin, click a panel to watch; scrolling (GSAP ScrollTrigger)
 * spins the ring and pushes the camera in while the headline breaks apart.
 */
export function EditingHero({ videos, eyebrow, title, lede }: { videos: VideoItem[]; eyebrow?: string; title?: string; lede?: string }) {
  const root = useRef<HTMLElement>(null);
  const controls = useRef<RingControls>({ progress: 0, active: true });
  const [use3D, setUse3D] = useState(false);
  const { open } = useLightbox();
  const ringItems = videos.filter((v) => v.videoUrl || v.posterUrl).slice(0, 12);

  useEffect(() => {
    // Client-only capability check; runs once after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUse3D(ringItems.length >= 3 && canRender3D());
  }, [ringItems.length]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create("[data-eh-title]", { type: "chars,words", mask: "words" });
        gsap.set("[data-hero-intro]", { autoAlpha: 1 });
        gsap
          .timeline({ defaults: { ease: "expo.out" }, delay: introDelay() })
          .from("[data-eh-eyebrow]", { y: 16, autoAlpha: 0, duration: 0.8 })
          .from(split.chars, { yPercent: 130, rotateX: -80, transformOrigin: "50% 100%", duration: 1.2, stagger: 0.018 }, "-=0.5")
          .from("[data-eh-fade]", { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, "-=0.9");

        // Scroll: ring spins + camera dives, headline chars scatter upward.
        gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            onUpdate: (self) => (controls.current.progress = self.progress),
          },
        })
          .to(split.chars, { yPercent: -140, opacity: 0, duration: 0.2, stagger: { each: 0.002, from: "random" }, ease: "power2.in" }, 0)
          .to("[data-eh-fade], [data-eh-eyebrow]", { y: -40, autoAlpha: 0, duration: 0.2, ease: "power2.in" }, 0)
          .fromTo("[data-eh-outro]", { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: "power2.out" }, 0.7)
          .to({}, { duration: 0.05 });
        return () => split.revert();
      });
      mm.add("(prefers-reduced-motion: reduce)", () => gsap.set("[data-hero-intro]", { autoAlpha: 1 }));
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="editing-title" className="relative h-[190vh] bg-bg text-fg transition-colors duration-500 motion-reduce:h-auto md:h-[230vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden motion-reduce:relative">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_60%,rgb(255_90_54/0.16),transparent_70%)] dark:bg-[radial-gradient(60%_50%_at_50%_60%,rgb(255_90_54/0.22),transparent_70%)]" />
        {use3D ? (
          <VideoRingScene items={ringItems} controls={controls} onSelect={(i) => open(ringItems, i)} />
        ) : (
          <PosterWall items={ringItems} />
        )}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-bg via-bg/70 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-bg via-bg/60 to-transparent" />

        {/* Flex column: headline and buttons can never overlap on short phones. */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-5 pb-8 pt-24 sm:px-8 sm:pb-12 sm:pt-32">
          <div className="mx-auto w-full max-w-7xl">
            <p data-hero-intro data-eh-eyebrow className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" /> {eyebrow || "Video editing studio"}
            </p>
            <h1
              id="editing-title"
              data-hero-intro
              data-eh-title
              className="mt-4 max-w-5xl font-display text-[clamp(2.3rem,7vw,7rem)] font-semibold leading-[0.92] tracking-tight [perspective:600px] [text-shadow:0_2px_30px_rgb(247_245_242/0.9)] dark:[text-shadow:0_4px_40px_rgb(0_0_0/0.7)]"
            >
              {title || "Edits people can\u2019t scroll past."}
            </h1>
          </div>

          <div className="pointer-events-auto mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-5 md:flex-row md:items-end md:gap-6">
            <div data-hero-intro data-eh-fade className="max-w-md">
              <p className="text-base text-fg-muted sm:text-lg">{lede || "Reels, YouTube, ads, podcast clips and motion graphics, cut for retention."}</p>
              <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6 sm:gap-3 max-sm:[&_a]:h-12 max-sm:[&_a]:px-5 max-sm:[&_a]:text-sm">
                <ButtonLink href="#edits" size="lg">
                  Watch our edits
                </ButtonLink>
                <ButtonLink href="/contact" size="lg" variant="secondary">
                  Send us your footage
                </ButtonLink>
              </div>
            </div>
            <p data-hero-intro data-eh-fade className="hidden items-center gap-3 text-sm text-fg-muted sm:flex">
              {use3D && (
                <span className="hidden items-center gap-2 md:inline-flex">
                  <Hand className="h-4 w-4" aria-hidden /> Drag to spin · click to play
                </span>
              )}
              <span className="inline-flex items-center gap-2">
                Scroll <ArrowDown className="h-4 w-4 animate-bounce" aria-hidden />
              </span>
            </p>
          </div>
        </div>

        <p
          data-eh-outro
          className="invisible pointer-events-none absolute inset-x-0 top-[12%] px-5 text-center font-display [text-shadow:0_2px_30px_rgb(247_245_242/0.9)] dark:[text-shadow:0_4px_40px_rgb(0_0_0/0.8)] text-[clamp(2rem,6vw,5.5rem)] font-semibold leading-none motion-reduce:hidden"
        >
          Every frame <span className="text-accent">on purpose.</span>
        </p>
      </div>
    </section>
  );
}
