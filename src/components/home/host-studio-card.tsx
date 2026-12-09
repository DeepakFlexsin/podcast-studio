"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowUpRight, BadgeCheck, Mic, Users } from "lucide-react";
import { MediaImage } from "@/components/shared/media-image";
import { TiltCard } from "@/components/motion/tilt-card";

export type HeroHost = {
  slug: string;
  name: string;
  category: string;
  imageUrl: string | null;
  accent: string;
};

/** Shown until hosts are added in /admin, so the card never looks empty. */
const FALLBACK_HOSTS: HeroHost[] = [
  { slug: "", name: "Celebrity host", category: "Celebrity", imageUrl: null, accent: "#ff5a36" },
  { slug: "", name: "Creator host", category: "Creator", imageUrl: null, accent: "#7c5cff" },
  { slug: "", name: "Expert host", category: "Industry expert", imageUrl: null, accent: "#1fb58f" },
];

const ROTATE_MS = 3600;
const WAVE = Array.from({ length: 36 }, (_, i) => 22 + Math.round(Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.21)) * 78));

function useTimer(start = 754) {
  const [s, setS] = useState(start);
  useEffect(() => {
    const id = setInterval(() => setS((v) => v + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

/**
 * Hero visual: a live "recording session" card that rotates through real hosts.
 * Users can pick a host from the avatar row; auto-rotation pauses while hovered.
 */
export function HostStudioCard({ hosts, total }: { hosts: HeroHost[]; total: number }) {
  const list = (hosts.length ? hosts : FALLBACK_HOSTS).slice(0, 5);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const time = useTimer();
  const host = list[active % list.length];

  useEffect(() => {
    if (paused || reduce || list.length < 2) return;
    const id = setTimeout(() => setActive((i) => (i + 1) % list.length), ROTATE_MS);
    return () => clearTimeout(id);
  }, [active, paused, reduce, list.length]);

  const float = (delay: number) =>
    reduce ? {} : { animate: { y: [0, -8, 0] }, transition: { duration: 5, repeat: Infinity, ease: "easeInOut" as const, delay } };

  return (
    <div
      className="relative mx-auto w-full max-w-[26rem]"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      {/* Soft accent halo behind the card. */}
      <div aria-hidden className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] opacity-90" />

      <TiltCard max={6} className="rounded-[2rem]">
        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-bg-elevated/85 p-4 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          {/* Top bar: REC + timer */}
          <div className="flex items-center justify-between px-1 pb-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
              <span aria-hidden className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-70" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              On air
            </span>
            <span className="font-mono text-xs tabular-nums text-fg-muted" aria-hidden>
              {time}
            </span>
          </div>

          {/* Host portrait, crossfades between hosts */}
          <div className="relative aspect-[4/3.6] overflow-hidden rounded-[1.4rem]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={host.name}
                className="absolute inset-0"
                initial={reduce ? false : { opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <MediaImage
                  src={host.imageUrl}
                  alt={host.name}
                  accent={host.accent}
                  priority={active === 0}
                  sizes="(min-width: 1024px) 420px, 90vw"
                  className="h-full w-full"
                />
              </motion.div>
            </AnimatePresence>
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={host.name}
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35 }}
                  className="min-w-0"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">Your host · {host.category}</p>
                  <p className="truncate font-display text-2xl font-semibold text-white">{host.name}</p>
                </motion.div>
              </AnimatePresence>
              {host.slug && (
                <Link
                  href={`/talent/${host.slug}`}
                  aria-label={`View ${host.name}'s profile`}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform duration-300 hover:scale-110"
                >
                  <ArrowUpRight className="h-5 w-5" aria-hidden />
                </Link>
              )}
            </div>
          </div>

          {/* Voice waveform */}
          <div aria-hidden className="mt-4 flex h-12 items-center justify-between gap-[3px] px-1">
            {WAVE.map((h, i) => (
              <span
                key={i}
                className="w-full origin-center rounded-full bg-accent/80 motion-safe:animate-[eq_1.1s_ease-in-out_infinite]"
                style={{ height: `${h}%`, animationDelay: `${-((i * 0.13) % 1.1)}s` }}
              />
            ))}
          </div>

          {/* Host picker */}
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-border px-1 pt-4">
            <div className="flex -space-x-2" role="group" aria-label="Choose a host">
              {list.map((h, i) => (
                <button
                  key={h.name}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show ${h.name}`}
                  aria-pressed={i === active}
                  className={`relative h-11 w-11 overflow-hidden rounded-full border-2 transition-all duration-300 ${
                    i === active ? "z-10 scale-110 border-accent" : "border-bg-elevated opacity-70 hover:opacity-100"
                  }`}
                >
                  <MediaImage src={h.imageUrl} alt="" label={h.name} accent={h.accent} sizes="44px" className="h-full w-full" />
                </button>
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-muted">
              <Mic className="h-3.5 w-3.5 text-accent" aria-hidden />
              Tap to switch
            </span>
          </div>
        </div>
      </TiltCard>

      {/* Floating proof chips */}
      <motion.div
        {...float(0)}
        className="absolute -left-4 top-24 hidden items-center gap-2 rounded-2xl border border-border bg-bg-elevated/90 px-3.5 py-2.5 text-sm font-medium shadow-xl backdrop-blur sm:flex lg:-left-14"
      >
        <BadgeCheck className="h-5 w-5 text-accent" aria-hidden />
        Host matched in 48h
      </motion.div>
      <motion.div
        {...float(1.4)}
        className="absolute -bottom-6 right-6 hidden items-center gap-2 rounded-2xl border border-border bg-bg-elevated/90 px-3.5 py-2.5 text-sm font-medium shadow-xl backdrop-blur sm:flex lg:-right-10"
      >
        <Users className="h-5 w-5 text-accent" aria-hidden />
        {total}+ hosts ready
      </motion.div>
    </div>
  );
}
