"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { VideoCard } from "./video-card";
import { ReelsRail } from "./reels-rail";
import { useLightbox } from "./lightbox";
import type { VideoItem } from "./types";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * Desktop: the section pins and the reels slide sideways as you scroll
 * (GSAP ScrollTrigger). Cards swing in on a 3D hinge and the whole strip
 * skews with scroll speed. Mobile / reduced motion: a swipeable rail.
 */
export function ReelsPinned({ videos, eyebrow, title, lede, action, titleId }: {
  videos: VideoItem[];
  eyebrow: string;
  title: string;
  lede?: string;
  action?: ReactNode;
  titleId?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const { open } = useLightbox();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        const skew = gsap.quickTo(el, "skewX", { duration: 0.5, ease: "power3" });
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            scrub: 0.8,
            start: "top top",
            end: () => `+=${distance()}`,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              skew(gsap.utils.clamp(-8, 8, self.getVelocity() / -400));
              gsap.set("[data-rp-bar]", { scaleX: self.progress });
            },
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-rp-card]").forEach((card) => {
          gsap.fromTo(
            card,
            { rotateY: -32, z: -180, autoAlpha: 0.3 },
            {
              rotateY: 0,
              z: 0,
              autoAlpha: 1,
              ease: "power2.out",
              scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 105%", end: "left 55%", scrub: true },
            },
          );
        });
        gsap.from("[data-rp-word]", {
          yPercent: 110,
          stagger: 0.06,
          duration: 1,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 70%" },
        });
      });
    },
    { scope: root },
  );

  if (!videos.length) return null;
  return (
    <>
      <div ref={root} className="relative hidden h-[100svh] overflow-hidden lg:motion-safe:block">
        <div ref={track} className="flex h-full items-center gap-8 pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-[20vw] will-change-transform [perspective:1400px]">
          <div className="w-[34rem] shrink-0 pr-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
            <h2 id={titleId} className="mt-4 font-display text-[clamp(3rem,5.4vw,5.5rem)] font-semibold leading-[0.95]">
              {title.split(" ").map((w, i) => (
                <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
                  <span data-rp-word className="inline-block">
                    {w}&nbsp;
                  </span>
                </span>
              ))}
            </h2>
            {lede && <p className="mt-6 max-w-sm text-lg text-fg-muted">{lede}</p>}
            {action && <div className="mt-8">{action}</div>}
            <div className="mt-10 h-1 w-64 overflow-hidden rounded-full bg-fg/10">
              <div data-rp-bar className="h-full origin-left scale-x-0 bg-accent" />
            </div>
          </div>
          {videos.map((v, i) => (
            <div key={v.slug} data-rp-card className="w-[clamp(15rem,19vw,19rem)] shrink-0 [transform-style:preserve-3d]">
              <span className="mb-3 block font-display text-sm text-fg-muted">{String(i + 1).padStart(2, "0")}</span>
              <VideoCard v={v} onOpen={() => open(videos, i)} className="aspect-[9/16]" />
            </div>
          ))}
        </div>
      </div>
      <div className="lg:motion-safe:hidden">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
          <h2 className="mt-4 font-display text-4xl font-semibold leading-[1] sm:text-5xl">{title}</h2>
          {lede && <p className="mt-4 text-fg-muted">{lede}</p>}
          {action && <div className="mt-6">{action}</div>}
        </div>
        <div className="mt-10">
          <ReelsRail videos={videos} />
        </div>
      </div>
    </>
  );
}
