"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { TalentCard, type TalentCardData } from "./talent-card";

/** Search + category chips; cards re-flow with Motion layout animations. */
export function TalentDirectory({ talent }: { talent: TalentCardData[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const q = useDeferredValue(query.trim().toLowerCase());

  const categories = useMemo(() => ["All", ...Array.from(new Set(talent.map((t) => t.category))).sort()], [talent]);
  const results = talent.filter(
    (t) =>
      (category === "All" || t.category === category) &&
      (!q || `${t.name} ${t.category} ${t.headline}`.toLowerCase().includes(q)),
  );

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <LayoutGroup id="talent-chips">
          <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
            {categories.map((c) => {
              const active = c === category;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(c)}
                  className={cn(
                    "relative min-h-11 rounded-full border px-5 text-sm font-medium transition-colors",
                    active ? "border-transparent text-accent-fg" : "border-border text-fg-muted hover:text-fg",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="chip-bg"
                      className="absolute inset-0 -z-10 rounded-full bg-accent"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  {c}
                </button>
              );
            })}
          </div>
        </LayoutGroup>

        <div className="relative w-full lg:w-80">
          <label htmlFor="talent-search" className="sr-only">
            Search talent
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" aria-hidden />
          <input
            id="talent-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or niche"
            className="h-12 w-full rounded-full border border-border bg-bg-elevated pl-11 pr-10 text-sm focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full hover:bg-fg/10"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <p aria-live="polite" className="mt-6 text-sm text-fg-muted">
        {results.length} {results.length === 1 ? "profile" : "profiles"}
        {category !== "All" && ` in ${category}`}
      </p>

      <motion.ul layout className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {results.map((t, i) => (
            <motion.li
              key={t.slug}
              layout
              initial={{ opacity: 0, scale: 0.9, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 260, damping: 28, delay: Math.min(i, 8) * 0.03 }}
            >
              <TalentCard t={t} priority={i < 4} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {results.length === 0 && (
        <div className="mt-10 rounded-[var(--radius-card)] border border-dashed border-border p-12 text-center">
          <p className="text-lg font-medium">No one matches that yet.</p>
          <p className="mt-2 text-fg-muted">
            Tell us who you&apos;re looking for. We work with far more talent than we list publicly.
          </p>
        </div>
      )}
    </div>
  );
}
