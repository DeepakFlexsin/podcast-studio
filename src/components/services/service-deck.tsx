"use client";

import Link from "next/link";
import { useCallback, useRef, useState, type PointerEvent } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { ServiceIcon } from "@/components/shared/service-icon";
import { formatINR } from "@/lib/utils";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export type DeckService = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  icon: string;
  startingPrice: number | null;
  priceNote: string | null;
  features: string[];
  tags: string[];
};

/** Where a card sits in the stack: 0 = front, 1.. = behind (peeking out above). */
const slot = (k: number) => ({
  yPercent: k * -7,
  scale: 1 - k * 0.07,
  rotateX: k * 4,
  autoAlpha: k > 3 ? 0 : 1,
  filter: `blur(0px) brightness(${1 - Math.min(k, 3) * 0.22})`,
  zIndex: 100 - k,
});

/**
 * A category's services as a pinned slide deck. Scrolling flips the front
 * slide up and away in 3D while the next one moves forward from the stack.
 * A side rail shows the counter, progress and a clickable index.
 * Mobile / reduced motion: a plain card grid.
 */
export function ServiceDeck({ index, title, blurb, services, titleId }: {
  index: number;
  title: string;
  blurb: string;
  services: DeckService[];
  titleId: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const n = services.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-deck-card]");
        cards.forEach((c, j) => gsap.set(c, slot(j)));
        if (n < 2) return;

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut", duration: 1 },
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            start: "top top",
            end: () => `+=${(n - 1) * window.innerHeight * 0.85}`,
            scrub: 0.7,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const i = Math.round(self.progress * (n - 1));
              setActive((a) => (a === i ? a : i));
              gsap.set("[data-deck-bar]", { scaleY: self.progress });
            },
          },
        });
        st.current = tl.scrollTrigger ?? null;
        for (let s = 1; s < n; s++) {
          const at = s - 1;
          // Front card flips up and away like a page being torn off a pad.
          tl.to(cards[s - 1], { yPercent: -125, rotateX: 38, rotateZ: s % 2 ? -5 : 5, scale: 0.92, autoAlpha: 0, filter: "blur(6px) brightness(1)", ease: "power3.in" }, at);
          for (let j = s; j < n; j++) tl.to(cards[j], slot(j - s), at + 0.15);
        }
        return () => {
          st.current = null;
        };
      });
    },
    { scope: root, dependencies: [n] },
  );

  /** Clicking the index scrolls to that slide. */
  const goTo = (i: number) => {
    const t = st.current;
    if (!t) return;
    const y = t.start + ((t.end - t.start) * i) / Math.max(1, n - 1);
    const lenis = (window as Window & { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <>
      {/* Desktop deck */}
      <div ref={root} className="relative hidden h-[100svh] items-center lg:motion-safe:flex">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-12 gap-10 px-8">
          {/* Side rail */}
          <div className="col-span-4 flex flex-col justify-center">
            <p className="font-display text-8xl font-semibold leading-none text-transparent [-webkit-text-stroke:1px_var(--accent)]">
              {String(index + 1).padStart(2, "0")}
            </p>
            <h2 id={titleId} className="mt-4 text-5xl font-semibold leading-[1]">
              {title}
            </h2>
            <p className="mt-4 max-w-sm text-lg text-fg-muted">{blurb}</p>

            <div className="mt-10 flex gap-6">
              <div className="relative w-px bg-border">
                <div data-deck-bar className="absolute inset-x-0 top-0 h-full origin-top scale-y-0 bg-accent" />
              </div>
              <ol className="space-y-1">
                {services.map((s, i) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={active === i ? "step" : undefined}
                      className={cn(
                        "group flex items-center gap-3 py-1.5 text-left text-sm transition-colors duration-300",
                        active === i ? "text-fg" : "text-fg-muted hover:text-fg",
                      )}
                    >
                      <span className={cn("font-mono text-xs transition-colors", active === i && "text-accent")}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "transition-transform duration-500 ease-[var(--ease-out-expo)]",
                          active === i ? "translate-x-1 font-medium" : "group-hover:translate-x-1",
                        )}
                      >
                        {s.title}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>

            {n > 1 && (
              <p aria-live="polite" className="mt-10 flex items-baseline gap-2 font-display">
                <span className="relative inline-block h-[1em] overflow-hidden text-4xl font-semibold leading-none">
                  <span key={active} className="block animate-[roll-in_0.6s_var(--ease-out-expo)_both]">
                    {String(active + 1).padStart(2, "0")}
                  </span>
                </span>
                <span className="text-fg-muted">/ {String(n).padStart(2, "0")}</span>
              </p>
            )}
          </div>

          {/* Slides */}
          <div className="relative col-span-8 h-[min(68vh,620px)] [perspective:1600px]">
            {services.map((s, i) => (
              <Slide key={s.id} s={s} i={i} n={n} />
            ))}
          </div>
        </div>
      </div>

      {/* Phones, tablets, reduced motion: swipeable slides */}
      <div className="lg:motion-safe:hidden">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="font-display text-6xl font-semibold leading-none text-transparent [-webkit-text-stroke:1px_var(--accent)]">
            {String(index + 1).padStart(2, "0")}
          </p>
          <h2 className="mt-3 text-4xl font-semibold sm:text-5xl">{title}</h2>
          <p className="mt-3 max-w-xl text-lg text-fg-muted">{blurb}</p>
        </div>
        <MobileSlides services={services} />
      </div>
    </>
  );
}

/** One full slide: big title, features, price, tags, with a cursor spotlight. */
function Slide({ s, i, n }: { s: DeckService; i: number; n: number }) {
  const onMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <article
      data-deck-card
      onPointerMove={onMove}
      style={{ zIndex: n - i }}
      className="group absolute inset-0 origin-[50%_0%] overflow-hidden rounded-[2rem] border border-border bg-bg-elevated shadow-[0_40px_120px_-40px_rgb(0_0_0/0.7)] will-change-transform"
    >
      {/* Ambient glow + cursor spotlight */}
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-accent/20 blur-[100px]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: "radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, var(--accent) 18%, transparent), transparent 70%)" }}
      />
      <div aria-hidden className="grain pointer-events-none absolute inset-0" />

      {/* Giant index number */}
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-10 right-6 font-display text-[16rem] font-semibold leading-none text-transparent opacity-60 [-webkit-text-stroke:1px_var(--border)] transition-[-webkit-text-stroke-color] duration-700 group-hover:[-webkit-text-stroke-color:var(--accent)]"
      >
        {String(i + 1).padStart(2, "0")}
      </span>

      <div className="relative grid h-full grid-cols-5 gap-8 p-10 xl:p-12">
        <div className="col-span-3 flex flex-col">
          <div className="flex items-center gap-4">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-accent-fg transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
              <ServiceIcon name={s.icon} className="h-6 w-6" />
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-fg-muted">
              Service {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
          </div>
          <h3 className="mt-8 text-[clamp(1.6rem,2.8vw,2.8rem)] font-semibold leading-[1.05] line-clamp-2">
            <Link href={`/services/${s.slug}`} className="hover:text-accent">
              {s.title}
            </Link>
          </h3>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-fg-muted line-clamp-3">{s.summary}</p>

          <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
            <Link
              href={`/services/${s.slug}`}
              className="group/cta inline-flex h-14 items-center gap-3 rounded-full bg-fg pl-7 pr-2 font-medium text-bg transition-transform duration-300 active:scale-[0.97]"
            >
              Explore service
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-accent-fg transition-transform duration-500 group-hover/cta:rotate-45">
                <ArrowUpRight className="h-5 w-5" aria-hidden />
              </span>
            </Link>
            <p className="text-sm">
              {s.startingPrice ? (
                <>
                  <span className="text-fg-muted">From </span>
                  <span className="font-display text-2xl font-semibold">{formatINR(s.startingPrice)}</span>
                  {s.priceNote && <span className="text-fg-muted"> {s.priceNote}</span>}
                </>
              ) : (
                <span className="text-fg-muted">Custom quote, tailored to your brief</span>
              )}
            </p>
          </div>
        </div>

        <div className="col-span-2 flex flex-col justify-center overflow-hidden">
          {s.features.length > 0 && (
            <ul className="space-y-2">
              {s.features.slice(0, 4).map((f, k) => (
                <li
                  key={f}
                  className="flex items-start gap-2.5 rounded-xl border border-border bg-bg/60 p-2.5 text-sm backdrop-blur transition-[transform,border-color] duration-500 ease-[var(--ease-out-expo)] group-hover:border-accent/30"
                  style={{ transitionDelay: `${k * 40}ms` }}
                >
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Check className="h-2.5 w-2.5" aria-hidden />
                  </span>
                  <span className="line-clamp-1">{f}</span>
                </li>
              ))}
            </ul>
          )}
          {s.tags.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tags">
              {s.tags.slice(0, 6).map((t) => (
                <li key={t} className="rounded-full border border-border px-3 py-1 text-xs text-fg-muted">
                  {t}
                </li>
              ))}
            </ul>
          )}
          {s.features.length === 0 && s.tags.length === 0 && (
            <Link href={`/services/${s.slug}`} className="inline-flex items-center gap-2 text-fg-muted hover:text-accent">
              See what&apos;s included <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

/** Touch-friendly deck: native scroll-snap (smooth on every phone), active slide in focus. */
function MobileSlides({ services }: { services: DeckService[] }) {
  const rail = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const n = services.length;

  const onScroll = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let dist = Infinity;
    items.forEach((it, i) => {
      const d = Math.abs(it.offsetLeft + it.offsetWidth / 2 - mid);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    setActive((a) => (a === best ? a : best));
  }, []);

  const go = (i: number) => {
    const el = rail.current;
    const it = el?.children[Math.max(0, Math.min(n - 1, i))] as HTMLElement | undefined;
    if (el && it) el.scrollTo({ left: it.offsetLeft - (el.clientWidth - it.offsetWidth) / 2, behavior: "smooth" });
  };

  return (
    <div className="mt-10">
      <ul
        ref={rail}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-5 pb-6 [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {services.map((s, i) => (
          <li
            key={s.id}
            aria-current={active === i ? "true" : undefined}
            className={cn(
              "w-[86%] shrink-0 snap-center transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)] sm:w-[68%] md:w-[58%]",
              active === i ? "scale-100 opacity-100" : "scale-[0.94] opacity-55",
            )}
          >
            <article className="relative flex h-full min-h-[27rem] flex-col overflow-hidden rounded-[1.75rem] border border-border bg-bg-elevated p-6 sm:p-8">
              <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-accent/20 blur-[80px]" />
              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-6 right-3 font-display text-[9rem] font-semibold leading-none text-transparent opacity-70 [-webkit-text-stroke:1px_var(--border)]"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="relative flex items-center justify-between">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-fg">
                  <ServiceIcon name={s.icon} className="h-5 w-5" />
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted">
                  {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                </span>
              </div>
              <h3 className="relative mt-6 text-3xl font-semibold leading-[1.02]">{s.title}</h3>
              <p className="relative mt-3 text-fg-muted">{s.summary}</p>
              {s.features.length > 0 && (
                <ul className="relative mt-5 space-y-2">
                  {s.features.slice(0, 3).map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                        <Check className="h-2.5 w-2.5" aria-hidden />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
              )}
              <div className="relative mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
                <p className="text-sm">
                  {s.startingPrice ? (
                    <>
                      <span className="text-fg-muted">From </span>
                      <span className="font-display text-xl font-semibold">{formatINR(s.startingPrice)}</span>
                    </>
                  ) : (
                    <span className="text-fg-muted">Custom quote</span>
                  )}
                </p>
                <Link
                  href={`/services/${s.slug}`}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-fg pl-5 pr-1.5 text-sm font-medium text-bg active:scale-[0.97]"
                >
                  Explore
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-accent-fg">
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </span>
                </Link>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {n > 1 && (
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose a service">
            {services.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active === i}
                aria-label={s.title}
                onClick={() => go(i)}
                className="flex h-8 items-center"
              >
                <span
                  className={cn(
                    "block h-1.5 rounded-full transition-[width,background-color] duration-500 ease-[var(--ease-out-expo)]",
                    active === i ? "w-8 bg-accent" : "w-1.5 bg-fg/25",
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-fg-muted">
              {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
            <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous service" className="flex h-11 w-11 items-center justify-center rounded-full border border-border disabled:opacity-30">
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button type="button" onClick={() => go(active + 1)} disabled={active === n - 1} aria-label="Next service" className="flex h-11 w-11 items-center justify-center rounded-full border border-border disabled:opacity-30">
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
