"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Eye, Play, SplitSquareHorizontal } from "lucide-react";
import { MediaImage } from "@/components/shared/media-image";
import { videoCategories, type VideoCategory } from "@/config/categories";
import { toEmbed, viewsLabel } from "@/lib/video";
import { cn } from "@/lib/utils";
import type { VideoItem } from "./types";

/**
 * Poster + silent preview. Desktop: plays on hover with a "Play" pill that
 * follows the cursor. Touch: plays while ≥70% on screen. Click opens the lightbox.
 */
export function VideoCard({ v, onOpen, className, showMeta = true }: {
  v: VideoItem;
  onOpen: () => void;
  className?: string;
  showMeta?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const reduce = useReducedMotion();
  const px = useSpring(useMotionValue(0), { stiffness: 400, damping: 35 });
  const py = useSpring(useMotionValue(0), { stiffness: 400, damping: 35 });
  const poster = v.posterUrl ?? toEmbed(v.embedUrl)?.thumb ?? null;

  const play = () => {
    const el = video.current;
    if (!el || reduce) return;
    el.play().then(() => setPlaying(true)).catch(() => {});
  };
  const stop = () => {
    const el = video.current;
    if (!el) return;
    el.pause();
    setPlaying(false);
  };

  // Touch devices: autoplay while mostly visible.
  useEffect(() => {
    if (reduce || window.matchMedia("(hover: hover)").matches || !ref.current) return;
    const io = new IntersectionObserver(([e]) => (e.intersectionRatio >= 0.7 ? play() : stop()), { threshold: [0, 0.7] });
    io.observe(ref.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  return (
    <button
      ref={ref}
      type="button"
      onClick={onOpen}
      onPointerEnter={(e) => e.pointerType === "mouse" && play()}
      onPointerLeave={(e) => e.pointerType === "mouse" && stop()}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        px.set(e.clientX - r.left);
        py.set(e.clientY - r.top);
      }}
      onFocus={play}
      onBlur={stop}
      aria-label={`Play “${v.title}”${v.client ? ` for ${v.client}` : ""}`}
      className={cn(
        "group relative block h-full w-full overflow-hidden rounded-[var(--radius-card)] border border-border bg-black text-left",
        className,
      )}
    >
      <motion.div layoutId={`video-${v.slug}`} className="absolute inset-0">
        <MediaImage src={poster} alt="" label={v.title} accent={v.accent} sizes="(min-width: 1024px) 33vw, 60vw" className="absolute inset-0" />
        {v.videoUrl && (
          <video
            ref={video}
            src={v.videoUrl}
            muted
            loop
            playsInline
            preload="none"
            onTimeUpdate={(e) => {
              const el = e.currentTarget;
              if (el.duration) setProgress(el.currentTime / el.duration);
            }}
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)]",
              playing ? "scale-105 opacity-100" : "opacity-0",
            )}
          />
        )}
      </motion.div>

      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />

      {/* Top badges */}
      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <span className="rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">
          {videoCategories[v.category as VideoCategory] ?? v.category}
        </span>
        <span className="flex gap-1.5">
          {v.beforeUrl && (
            <span title="Before / after available" className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-accent-fg">
              <SplitSquareHorizontal className="h-3.5 w-3.5" aria-hidden />
            </span>
          )}
          {v.duration && <span className="rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{v.duration}</span>}
        </span>
      </div>

      {/* Centre play icon (hidden while hovering on desktop, where the cursor pill takes over) */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-all duration-500",
          playing ? "scale-75 opacity-0" : "opacity-100 [@media(hover:hover)]:group-hover:opacity-0",
        )}
      >
        <Play className="h-5 w-5 translate-x-[1px] fill-current" />
      </span>

      {/* Cursor-following pill (desktop) */}
      {!reduce && (
        <motion.span
          aria-hidden
          style={{ x: px, y: py }}
          className="pointer-events-none absolute left-0 top-0 z-10 hidden [@media(hover:hover)]:block"
        >
          <span className="-ml-10 -mt-5 flex h-10 w-20 scale-50 items-center justify-center gap-1.5 rounded-full bg-accent text-xs font-semibold text-accent-fg opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
            <Play className="h-3 w-3 fill-current" /> Play
          </span>
        </motion.span>
      )}

      {showMeta && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 text-white">
          <p className="line-clamp-2 font-display text-lg font-semibold leading-tight">{v.title}</p>
          <p className="mt-1 flex items-center gap-2 text-xs text-white/70">
            {v.client && <span className="truncate">{v.client}</span>}
            {viewsLabel(v.views) && (
              <span className="inline-flex shrink-0 items-center gap-1">
                <Eye className="h-3 w-3" aria-hidden /> {viewsLabel(v.views)}
              </span>
            )}
          </p>
        </div>
      )}

      {/* Playback progress */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
        <span className="block h-full origin-left bg-accent" style={{ transform: `scaleX(${playing ? progress : 0})` }} />
      </span>
    </button>
  );
}
