"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { VideoCard } from "./video-card";
import { useLightbox } from "./lightbox";
import type { VideoItem } from "./types";

/** Horizontal, snap-scrolling rail of vertical (9:16) edits, like a phone feed. */
export function ReelsRail({ videos }: { videos: VideoItem[] }) {
  const { open } = useLightbox();
  const rail = useRef<HTMLUListElement>(null);
  const scroll = (dir: number) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });
  if (!videos.length) return null;

  return (
    <div className="relative">
      <ul
        ref={rail}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-5 pb-4 [scrollbar-width:none] sm:px-8 xl:px-[max(2rem,calc((100vw-80rem)/2+2rem))] [&::-webkit-scrollbar]:hidden"
      >
        {videos.map((v, i) => (
          <li key={v.slug} className="aspect-[9/16] w-[62vw] shrink-0 snap-start sm:w-[260px] lg:w-[300px]">
            <VideoCard v={v} onOpen={() => open(videos, i)} />
          </li>
        ))}
      </ul>
      <div className="mt-4 hidden justify-end gap-2 px-8 sm:flex xl:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        <button type="button" onClick={() => scroll(-1)} aria-label="Scroll reels left" className="flex h-12 w-12 items-center justify-center rounded-full border border-border hover:border-fg/40">
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
        <button type="button" onClick={() => scroll(1)} aria-label="Scroll reels right" className="flex h-12 w-12 items-center justify-center rounded-full border border-border hover:border-fg/40">
          <ChevronRight className="h-5 w-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
