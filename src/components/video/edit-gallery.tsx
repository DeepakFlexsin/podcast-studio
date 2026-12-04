"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useState } from "react";
import { videoCategories, type VideoCategory } from "@/config/categories";
import { cn } from "@/lib/utils";
import { VideoCard } from "./video-card";
import { useLightbox } from "./lightbox";
import type { VideoItem } from "./types";

/**
 * Filterable mosaic: vertical edits span two rows, horizontal span two columns,
 * packed densely. Filtering re-flows the grid with Motion layout animations.
 */
export function EditGallery({ videos }: { videos: VideoItem[] }) {
  const { open } = useLightbox();
  const [cat, setCat] = useState<string>("all");
  const cats = ["all", ...Object.keys(videoCategories).filter((c) => videos.some((v) => v.category === c))];
  const shown = videos.filter((v) => cat === "all" || v.category === cat);

  return (
    <div>
      <LayoutGroup id="edit-filter">
        <div role="group" aria-label="Filter edits" className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={cn(
                "relative min-h-11 rounded-full border px-5 text-sm font-medium transition-colors",
                cat === c ? "border-transparent text-accent-fg" : "border-border text-fg-muted hover:text-fg",
              )}
            >
              {cat === c && (
                <motion.span layoutId="edit-chip" className="absolute inset-0 -z-10 rounded-full bg-accent" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
              )}
              {c === "all" ? "All edits" : videoCategories[c as VideoCategory]}
            </button>
          ))}
        </div>
      </LayoutGroup>

      <div className="[container-type:inline-size]">
        <motion.ul
          layout
          className="mt-8 grid grid-flow-dense grid-cols-2 gap-4 [--cols:2] lg:grid-cols-4 lg:[--cols:4]"
          style={{ gridAutoRows: "calc((100cqw - (var(--cols) - 1) * 1rem) / var(--cols) * 0.9)" }}
        >
          <AnimatePresence mode="popLayout">
            {shown.map((v) => (
              <motion.li
                key={v.slug}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 260, damping: 30 }}
                className={cn(v.format === "vertical" ? "row-span-2" : v.format === "horizontal" ? "col-span-2" : "")}
              >
                <VideoCard v={v} onOpen={() => open(shown, shown.indexOf(v))} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>
    </div>
  );
}
