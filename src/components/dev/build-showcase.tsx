"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { MediaImage } from "@/components/shared/media-image";
import { cn } from "@/lib/utils";

export type Build = {
  slug: string;
  title: string;
  client: string;
  year: number;
  summary: string;
  coverUrl: string | null;
  accent: string;
  liveUrl: string | null;
  tags: string[];
  metrics: { value: string; label: string }[];
};

/** Real software projects, each in a browser frame that tilts up into place as you scroll. */
export function BuildShowcase({ builds }: { builds: Build[] }) {
  return (
    <ol className="space-y-20 sm:space-y-28">
      {builds.map((b, i) => (
        <BuildRow key={b.slug} b={b} index={i} flip={i % 2 === 1} />
      ))}
    </ol>
  );
}

function BuildRow({ b, index, flip }: { b: Build; index: number; flip: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 22, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.86, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 60, 0]);
  const host = b.liveUrl ? b.liveUrl.replace(/^https?:\/\/(www\.)?/, "") : `${b.client.toLowerCase().replace(/[^a-z0-9]+/g, "")}.app`;

  return (
    <li ref={ref} className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14">
      {/* Browser mockup */}
      <motion.div style={{ rotateX, scale, y, transformPerspective: 1400 }} className={cn("min-w-0 origin-bottom lg:col-span-7", flip && "lg:order-2")}>
        <Link href={`/development/${b.slug}`} className="group block" aria-label={`Read the ${b.title} case study`}>
          <div className="overflow-hidden rounded-2xl border border-border bg-bg-elevated shadow-2xl shadow-black/10 transition-[border-color,box-shadow] duration-500 group-hover:border-accent/50 group-hover:shadow-accent/10 sm:rounded-3xl">
            <div className="flex items-center gap-1.5 border-b border-border px-3 py-2.5 sm:px-4 sm:py-3">
              <span className="h-2 w-2 rounded-full bg-red-400 sm:h-2.5 sm:w-2.5" />
              <span className="h-2 w-2 rounded-full bg-amber-400 sm:h-2.5 sm:w-2.5" />
              <span className="h-2 w-2 rounded-full bg-emerald-400 sm:h-2.5 sm:w-2.5" />
              <span className="ml-2 min-w-0 flex-1 truncate rounded-md bg-bg px-2.5 py-1 font-mono text-[10px] text-fg-muted sm:ml-3 sm:text-[11px]">{host}</span>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden">
              <MediaImage
                src={b.coverUrl}
                alt={b.title}
                accent={b.accent}
                label={b.client}
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="absolute inset-0"
                imgClassName="transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-[1.06]"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white opacity-0 backdrop-blur transition-[opacity,transform] duration-300 group-hover:opacity-100 sm:translate-y-2 sm:group-hover:translate-y-0">
                View case study <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </span>
            </div>
          </div>
        </Link>
      </motion.div>

      {/* Story */}
      <div className={cn("min-w-0 lg:col-span-5", flip && "lg:order-1")}>
        <Fade>
          <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-fg-muted">
            <span className="font-display text-2xl tracking-normal text-accent">{String(index + 1).padStart(2, "0")}</span>
            {b.client} · {b.year}
          </p>
          <h3 className="mt-3 text-2xl font-semibold leading-tight sm:text-3xl">
            <Link href={`/development/${b.slug}`} className="hover:text-accent">
              {b.title}
            </Link>
          </h3>
          <p className="mt-3 leading-relaxed text-fg-muted">{b.summary}</p>
        </Fade>

        {b.metrics.length > 0 && (
          <dl className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
            {b.metrics.slice(0, 3).map((m, n) => (
              <Fade key={m.label} delay={0.1 + n * 0.1} className="rounded-2xl border border-border bg-bg-elevated p-3 sm:p-4">
                <dd className="truncate font-display text-lg font-semibold text-accent sm:text-2xl">{m.value}</dd>
                <dt className="mt-1 text-[11px] leading-snug text-fg-muted sm:text-xs">{m.label}</dt>
              </Fade>
            ))}
          </dl>
        )}

        {b.tags.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tech stack">
            {b.tags.map((t, n) => (
              <motion.li
                key={t}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: 0.2 + n * 0.05, type: "spring", stiffness: 300, damping: 20 }}
                className="rounded-full border border-border px-3 py-1 font-mono text-xs text-fg-muted"
              >
                {t}
              </motion.li>
            ))}
          </ul>
        )}

        <Fade delay={0.2} className="mt-7 flex flex-wrap gap-2">
          <Link
            href={`/development/${b.slug}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fg px-5 text-sm font-semibold text-bg transition-transform hover:-translate-y-0.5 active:scale-95"
          >
            Read case study <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
          {b.liveUrl && (
            <a
              href={b.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 text-sm font-semibold transition-colors hover:border-accent/60 hover:text-accent"
            >
              Visit live <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
          )}
        </Fade>
      </div>
    </li>
  );
}

function Fade({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

