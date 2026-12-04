"use client";

import { useEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Before/after: the edited video sits on top, clipped by a draggable divider,
 * over the raw footage. Both play muted, kept in sync.
 * Keyboard: the divider is a real range input (arrow keys work).
 */
export function CompareSlider({ after, before, poster, className, autoPlay = true }: {
  after: string;
  before: string;
  poster?: string | null;
  className?: string;
  autoPlay?: boolean;
}) {
  const [pos, setPos] = useState(50);
  const a = useRef<HTMLVideoElement>(null);
  const b = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  // Keep the raw clip in sync with the edited one.
  useEffect(() => {
    const va = a.current;
    const vb = b.current;
    if (!va || !vb) return;
    const sync = () => {
      if (Math.abs(vb.currentTime - va.currentTime) > 0.15) vb.currentTime = va.currentTime;
    };
    const play = () => vb.play().catch(() => {});
    const pause = () => vb.pause();
    va.addEventListener("timeupdate", sync);
    va.addEventListener("play", play);
    va.addEventListener("pause", pause);
    return () => {
      va.removeEventListener("timeupdate", sync);
      va.removeEventListener("play", play);
      va.removeEventListener("pause", pause);
    };
  }, []);

  const setFromPointer = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  return (
    <div
      ref={box}
      className={cn("relative select-none overflow-hidden bg-black", className)}
      onPointerDown={(e) => {
        dragging.current = true;
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
        setFromPointer(e.clientX);
      }}
      onPointerMove={(e) => dragging.current && setFromPointer(e.clientX)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      style={{ touchAction: "pan-y" }}
    >
      <video ref={b} src={before} muted loop playsInline preload="metadata" className="absolute inset-0 h-full w-full object-cover" />
      <video
        ref={a}
        src={after}
        poster={poster ?? undefined}
        muted
        loop
        playsInline
        autoPlay={autoPlay}
        preload="metadata"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
      />

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
        Raw footage
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-fg">
        Our edit
      </span>

      {/* Divider + handle */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_20px_rgba(0,0,0,0.6)]" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-xl">
          <MoveHorizontal className="h-5 w-5" />
        </span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={Math.round(pos)}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Compare raw footage and edited video"
        className="absolute inset-x-0 bottom-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
