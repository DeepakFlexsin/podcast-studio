"use client";

import { useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/**
 * The /editing "Reels" treatment for any list of cards. Desktop: the section
 * pins and the cards slide sideways as you scroll, swinging in on a 3D
 * hinge while the strip skews with scroll speed. Mobile / reduced motion:
 * a swipeable snap rail.
 */
export function HorizontalPinned({ items, eyebrow, title, lede, action, titleId, cardClassName = "w-[clamp(16rem,22vw,22rem)]" }: {
  items: { key: string; node: ReactNode }[];
  eyebrow: string;
  title: string;
  lede?: string;
  action?: ReactNode;
  titleId?: string;
  /** Width of each card on desktop. */
  cardClassName?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLUListElement>(null);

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
              gsap.set("[data-hp-bar]", { scaleX: self.progress });
            },
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-hp-card]").forEach((card) => {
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
        gsap.from("[data-hp-word]", {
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

  if (!items.length) return null;
  const scroll = (dir: number) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <>
      <div ref={root} className="relative hidden h-[100svh] overflow-hidden lg:motion-safe:block">
        <div ref={track} className="flex h-full items-center gap-8 pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-[20vw] will-change-transform [perspective:1400px]">
          <div className="w-[34rem] shrink-0 pr-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
            <h2 id={titleId} className="mt-4 font-display text-[clamp(3rem,5.4vw,5.5rem)] font-semibold leading-[0.95]">
              {title.split(" ").map((w, i) => (
                <span key={i} className="inline-block overflow-hidden pb-1 align-bottom">
                  <span data-hp-word className="inline-block">
                    {w}&nbsp;
                  </span>
                </span>
              ))}
            </h2>
            {lede && <p className="mt-6 max-w-sm text-lg text-fg-muted">{lede}</p>}
            {action && <div className="mt-8">{action}</div>}
            <div className="mt-10 h-1 w-64 overflow-hidden rounded-full bg-fg/10">
              <div data-hp-bar className="h-full origin-left scale-x-0 bg-accent" />
            </div>
          </div>
          {items.map((it, i) => (
            <div key={it.key} data-hp-card className={`${cardClassName} shrink-0 [transform-style:preserve-3d]`}>
              <span className="mb-3 block font-display text-sm text-fg-muted">{String(i + 1).padStart(2, "0")}</span>
              {it.node}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile / reduced motion: snap rail. */}
      <div className="lg:motion-safe:hidden">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
          <h2 className="mt-4 font-display text-4xl font-semibold leading-[1] sm:text-5xl">{title}</h2>
          {lede && <p className="mt-4 text-fg-muted">{lede}</p>}
          {action && <div className="mt-6">{action}</div>}
        </div>
        <ul
          ref={rail}
          className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-4 [scrollbar-width:none] sm:px-8 xl:px-[max(2rem,calc((100vw-80rem)/2+2rem))] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((it) => (
            <li key={it.key} className="w-[72vw] shrink-0 snap-start sm:w-[300px]">
              {it.node}
            </li>
          ))}
        </ul>
        <div className="mt-4 hidden justify-end gap-2 px-8 sm:flex xl:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <button type="button" onClick={() => scroll(-1)} aria-label="Scroll left" className="flex h-12 w-12 items-center justify-center rounded-full border border-border hover:border-fg/40">
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Scroll right" className="flex h-12 w-12 items-center justify-center rounded-full border border-border hover:border-fg/40">
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>
    </>
  );
}
