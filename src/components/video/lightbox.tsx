"use client";

import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye, SplitSquareHorizontal, Clapperboard, X } from "lucide-react";
import { lockScroll } from "@/components/providers/smooth-scroll";
import { videoCategories, type VideoCategory } from "@/config/categories";
import { toEmbed, viewsLabel } from "@/lib/video";
import { cn } from "@/lib/utils";
import { CompareSlider } from "./compare-slider";
import type { VideoItem } from "./types";

type Ctx = { open: (list: VideoItem[], index: number) => void };
const LightboxContext = createContext<Ctx>({ open: () => {} });
export const useLightbox = () => useContext(LightboxContext);

/** Provides a cinematic video player modal to every card beneath it. */
export function VideoLightboxProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ list: VideoItem[]; index: number } | null>(null);
  const open = useCallback((list: VideoItem[], index: number) => setState({ list, index }), []);
  const close = useCallback(() => setState(null), []);

  return (
    <LightboxContext.Provider value={{ open }}>
      {children}
      <AnimatePresence>
        {state && (
          <Lightbox
            key="lightbox"
            list={state.list}
            index={state.index}
            onIndex={(i) => setState((s) => (s ? { ...s, index: i } : s))}
            onClose={close}
          />
        )}
      </AnimatePresence>
    </LightboxContext.Provider>
  );
}

function Lightbox({ list, index, onIndex, onClose }: {
  list: VideoItem[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const v = list[index];
  const [compare, setCompare] = useState(false);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const embed = !v.videoUrl ? toEmbed(v.embedUrl) : null;
  const vertical = v.format === "vertical";

  const go = useCallback(
    (d: number) => {
      setCompare(false);
      onIndex((index + d + list.length) % list.length);
    },
    [index, list.length, onIndex],
  );

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    lockScroll(true);
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      prev?.focus?.();
    };
  }, [go, onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={v.title}
      data-lenis-prevent
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div aria-hidden className="absolute inset-0 bg-black/85 backdrop-blur-xl" onClick={onClose} />

      <div className={cn("relative grid w-full items-center gap-6", vertical ? "max-w-5xl lg:grid-cols-[auto_1fr]" : "max-w-6xl")}>
        {/* Player */}
        <motion.div
          layoutId={`video-${v.slug}`}
          transition={{ type: "spring", stiffness: 260, damping: 32 }}
          className={cn(
            "relative mx-auto w-full overflow-hidden rounded-[1.5rem] bg-black shadow-2xl shadow-black/60",
            vertical ? "aspect-[9/16] max-h-[80vh] w-auto" : v.format === "square" ? "aspect-square max-h-[75vh]" : "aspect-video",
          )}
          style={vertical ? { height: "min(80vh, 760px)" } : undefined}
        >
          {compare && v.videoUrl && v.beforeUrl ? (
            <CompareSlider after={v.videoUrl} before={v.beforeUrl} poster={v.posterUrl} className="absolute inset-0" />
          ) : v.videoUrl ? (
            <video
              key={v.slug}
              src={v.videoUrl}
              poster={v.posterUrl ?? undefined}
              controls
              autoPlay
              playsInline
              className="absolute inset-0 h-full w-full object-contain"
            />
          ) : embed ? (
            <iframe
              key={v.slug}
              src={embed.src}
              title={v.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          ) : null}
        </motion.div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className={cn("relative text-white", !vertical && "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between")}
        >
          <div className={cn(vertical && "max-w-md")}>
            <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: v.accent }}>
              {videoCategories[v.category as VideoCategory] ?? v.category}
            </p>
            <h2 className="mt-2 text-3xl font-semibold leading-tight sm:text-4xl">{v.title}</h2>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/70">
              {v.client && <span>{v.client}</span>}
              {viewsLabel(v.views) && (
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" aria-hidden /> {viewsLabel(v.views)}
                </span>
              )}
            </p>
            {v.description && vertical && <p className="mt-5 leading-relaxed text-white/80">{v.description}</p>}
            {v.tools.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tools used">
                {v.tools.map((t) => (
                  <li key={t} className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/80">
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className={cn("flex flex-wrap gap-2", vertical && "mt-8")}>
            {v.beforeUrl && v.videoUrl && (
              <button
                type="button"
                onClick={() => setCompare((c) => !c)}
                aria-pressed={compare}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors",
                  compare ? "bg-white text-black" : "bg-accent text-accent-fg",
                )}
              >
                <SplitSquareHorizontal className="h-4 w-4" aria-hidden />
                {compare ? "Watch final edit" : "Compare raw vs edit"}
              </button>
            )}
            <Link
              href="/contact"
              onClick={onClose}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-semibold text-white hover:bg-white/10"
            >
              <Clapperboard className="h-4 w-4" aria-hidden /> Get edits like this
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Controls */}
      <button
        ref={closeBtn}
        type="button"
        onClick={onClose}
        aria-label="Close player"
        className="fixed right-4 top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20"
      >
        <X className="h-5 w-5" aria-hidden />
      </button>
      {list.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous video"
            className="fixed left-3 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20 sm:flex"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next video"
            className="fixed right-3 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20 sm:flex"
          >
            <ChevronRight className="h-6 w-6" aria-hidden />
          </button>
          <p className="fixed bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-white/10 px-3 py-1 font-mono text-xs text-white/80 backdrop-blur">
            {index + 1} / {list.length}
          </p>
        </>
      )}
    </motion.div>
  );
}
