"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRight, LayoutGrid, List } from "lucide-react";
import { MediaImage } from "@/components/shared/media-image";
import { categoryLabels, type Category } from "@/config/categories";
import { cn } from "@/lib/utils";
import type { WorkCardData } from "./work-card";

gsap.registerPlugin(Flip);

type View = "list" | "grid";

/**
 * All projects with two views. Switching view or filter morphs every item to
 * its new position/size with GSAP Flip. In list view, a preview image
 * follows the cursor over the hovered row.
 */
export function WorkIndex({ works }: { works: WorkCardData[] }) {
  const [view, setView] = useState<View>("list");
  const [filter, setFilter] = useState<string>("all");
  const [hovered, setHovered] = useState<WorkCardData | null>(null);
  const container = useRef<HTMLUListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  // Cursor-following preview (springs for a slight lag).
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 250, damping: 30, mass: 0.5 });
  const y = useSpring(my, { stiffness: 250, damping: 30, mass: 0.5 });

  const categories = ["all", ...Array.from(new Set(works.map((w) => w.category)))];

  /** Record positions before React re-renders, then animate from them. */
  const change = (fn: () => void) => {
    if (container.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flipState.current = Flip.getState(container.current.querySelectorAll("[data-flip], [data-flip-img]"));
    }
    fn();
  };

  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    Flip.from(state, {
      duration: 0.8,
      ease: "expo.inOut",
      stagger: 0.025,
      absolute: true,
      nested: true,
      prune: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.3 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.4 }),
    });
  }, [view, filter]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={() => filter !== c && change(() => setFilter(c))}
              className={cn(
                "min-h-11 rounded-full border px-5 text-sm font-medium transition-colors",
                filter === c ? "border-accent bg-accent text-accent-fg" : "border-border text-fg-muted hover:text-fg",
              )}
            >
              {c === "all" ? "All work" : (categoryLabels[c as Category] ?? c)}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Layout" className="inline-flex rounded-full border border-border p-1">
          {(["list", "grid"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              aria-label={`${v} view`}
              onClick={() => view !== v && change(() => setView(v))}
              className={cn(
                "inline-flex h-10 w-12 items-center justify-center rounded-full transition-colors",
                view === v ? "bg-fg text-bg" : "text-fg-muted hover:text-fg",
              )}
            >
              {v === "list" ? <List className="h-4 w-4" aria-hidden /> : <LayoutGrid className="h-4 w-4" aria-hidden />}
            </button>
          ))}
        </div>
      </div>

      <ul
        ref={container}
        onPointerMove={(e) => {
          mx.set(e.clientX);
          my.set(e.clientY);
        }}
        onPointerLeave={() => setHovered(null)}
        className={cn("mt-10", view === "grid" ? "grid gap-x-6 gap-y-12 md:grid-cols-2" : "border-t border-border")}
      >
        {works.map((w) => {
          const visible = filter === "all" || w.category === filter;
          return (
            <li
              key={w.slug}
              data-flip
              data-flip-id={`item-${w.slug}`}
              className={cn(!visible && "hidden", view === "list" && "border-b border-border")}
              onPointerEnter={(e) => view === "list" && e.pointerType === "mouse" && setHovered(w)}
            >
              <Link
                href={`/work/${w.slug}`}
                className={cn(
                  "group block",
                  view === "list" && "grid grid-cols-[1fr_auto] items-center gap-6 py-7 sm:grid-cols-[4.5rem_1fr_12rem_5rem_auto]",
                )}
              >
                <div
                  data-flip-img
                  data-flip-id={`img-${w.slug}`}
                  className={cn(
                    "relative overflow-hidden",
                    view === "grid"
                      ? "aspect-[16/11] rounded-[var(--radius-card)] border border-border"
                      : "hidden aspect-square w-[4.5rem] rounded-xl sm:block",
                  )}
                >
                  <MediaImage
                    src={w.coverUrl}
                    alt=""
                    label={w.client}
                    accent={w.accent}
                    sizes={view === "grid" ? "(min-width: 768px) 50vw, 100vw" : "72px"}
                    className="absolute inset-0"
                    imgClassName="transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-105"
                  />
                </div>

                <div className={cn(view === "grid" && "mt-5")}>
                  <h3
                    className={cn(
                      "font-semibold transition-[color,transform] duration-500 ease-[var(--ease-out-expo)] group-hover:text-accent",
                      view === "list" ? "text-2xl sm:text-4xl sm:group-hover:translate-x-3" : "text-2xl",
                    )}
                  >
                    {w.title}
                  </h3>
                  <p className={cn("text-fg-muted", view === "list" ? "mt-1 text-sm sm:hidden" : "mt-2")}>
                    {view === "list" ? `${w.client} · ${w.year}` : w.summary}
                  </p>
                </div>

                {view === "list" && (
                  <>
                    <span className="hidden text-fg-muted sm:block">{w.client}</span>
                    <span className="hidden font-mono text-sm text-fg-muted sm:block">{w.year}</span>
                    <ArrowUpRight
                      aria-hidden
                      className="h-6 w-6 text-fg-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent"
                    />
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Floating preview for list view (desktop mouse only). */}
      <motion.div
        aria-hidden
        style={{ x, y }}
        className="pointer-events-none fixed left-0 top-0 z-40 hidden lg:block"
      >
        <AnimatePresence>
          {view === "list" && hovered && (
            <motion.div
              key={hovered.slug}
              initial={{ opacity: 0, scale: 0.6, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.6, rotate: 6 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="absolute -left-40 -top-28 h-56 w-80 overflow-hidden rounded-2xl shadow-2xl shadow-black/40"
            >
              <MediaImage src={hovered.coverUrl} alt="" label={hovered.client} accent={hovered.accent} sizes="320px" className="absolute inset-0" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
