"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { MediaImage } from "@/components/shared/media-image";
import { categoryLabels, type Category } from "@/config/categories";
import type { WorkCardData } from "./work-card";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Featured = WorkCardData & { metrics: { value: string; label: string }[] };

/**
 * Featured projects as full-height cards that stack: each card sticks, and
 * as the next one slides over it, it scales back and dims (GSAP scrub).
 * Reduced motion: plain sticky stack without the scale/dim.
 */
export function StackedShowcase({ works }: { works: Featured[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]");
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next) return;
          gsap.to(card.querySelector("[data-stack-inner]"), {
            scale: 0.9,
            yPercent: -4,
            filter: "brightness(0.45)",
            ease: "none",
            scrollTrigger: { trigger: next, start: "top bottom", end: "top 15%", scrub: true },
          });
        });
        // Cover images drift inside their frames for depth.
        gsap.utils.toArray<HTMLElement>("[data-stack-img]").forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -6 },
            { yPercent: 6, ease: "none", scrollTrigger: { trigger: img, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative">
      {works.map((w, i) => (
        <div key={w.slug} data-stack-card className="sticky top-[12vh] h-[78vh] min-h-[520px] py-2">
          <div
            data-stack-inner
            className="relative h-full origin-top overflow-hidden rounded-[2rem] border border-border will-change-transform"
            style={{ background: `linear-gradient(140deg, ${w.accent}33, transparent 45%), var(--bg-elevated)` }}
          >
            <Link href={`/development/${w.slug}`} className="group grid h-full lg:grid-cols-2">
              <div className="relative z-10 flex flex-col justify-between p-7 sm:p-10 lg:p-14">
                <div className="flex items-center gap-3 text-sm text-fg-muted">
                  <span className="font-mono">{String(i + 1).padStart(2, "0")}</span>
                  <span className="h-px w-8 bg-border" aria-hidden />
                  <span>{categoryLabels[w.category as Category] ?? w.category}</span>
                  <span>·</span>
                  <span>{w.year}</span>
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: w.accent }}>
                    {w.client}
                  </p>
                  <h3 className="mt-3 text-[clamp(1.4rem,3vw,2.6rem)] font-semibold leading-[1.05] line-clamp-2">{w.title}</h3>
                  <p className="mt-4 max-w-md text-base text-fg-muted line-clamp-3">{w.summary}</p>
                </div>
                <div className="flex flex-wrap items-end justify-between gap-6">
                  <dl className="flex gap-8">
                    {w.metrics.slice(0, 2).map((m) => (
                      <div key={m.label}>
                        <dd className="font-display text-3xl font-semibold sm:text-4xl">{m.value}</dd>
                        <dt className="text-xs text-fg-muted">{m.label}</dt>
                      </div>
                    ))}
                  </dl>
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-fg text-bg transition-transform duration-500 group-hover:rotate-45 group-hover:scale-110">
                    <ArrowUpRight className="h-6 w-6" aria-hidden />
                    <span className="sr-only">View case study</span>
                  </span>
                </div>
              </div>
              <div className="relative hidden overflow-hidden lg:block">
                <div data-stack-img className="absolute -inset-y-[8%] inset-x-0">
                  <MediaImage
                    src={w.coverUrl}
                    alt={w.title}
                    label={w.client}
                    accent={w.accent}
                    sizes="50vw"
                    className="absolute inset-0"
                    imgClassName="transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-105"
                  />
                </div>
              </div>
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
