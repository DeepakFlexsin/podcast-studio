"use client";

import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { Search, X } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { PostCard, type PostCardData } from "./post-card";

/** Category chips + search over all posts; cards re-flow with layout animations. */
export function BlogIndex({ posts }: { posts: (PostCardData & { tags: string })[] }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim().toLowerCase());
  const categories = useMemo(() => ["All", ...Array.from(new Set(posts.map((p) => p.category))).sort()], [posts]);
  const results = posts.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      (!q || `${p.title} ${p.excerpt} ${p.tags} ${p.category}`.toLowerCase().includes(q)),
  );

  return (
    <MotionConfig reducedMotion="user">
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <LayoutGroup id="blog-cats">
          <div role="group" aria-label="Filter by topic" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
            {categories.map((c) => {
              const active = c === category;
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(c)}
                  className={cn(
                    "relative h-11 shrink-0 whitespace-nowrap rounded-full px-5 text-sm font-medium transition-colors",
                    active ? "text-accent-fg" : "text-fg-muted hover:bg-fg/5 hover:text-fg",
                  )}
                >
                  {active && (
                    <motion.span layoutId="blog-cat" className="absolute inset-0 -z-10 rounded-full bg-accent" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                  )}
                  {c}
                </button>
              );
            })}
          </div>
        </LayoutGroup>
        <div className="relative w-full lg:w-80">
          <label htmlFor="blog-search" className="sr-only">
            Search articles
          </label>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" aria-hidden />
          <input
            id="blog-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles"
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
        {results.length} {results.length === 1 ? "article" : "articles"}
        {category !== "All" && ` in ${category}`}
      </p>

      <motion.ul layout className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {results.map((p, i) => (
            <motion.li
              key={p.slug}
              layout
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-8% 0px" }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.2, ease: "easeIn" } }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: (i % 3) * 0.05 }}
            >
              <PostCard p={p} />
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {results.length === 0 && (
        <div className="mt-6 rounded-[var(--radius-card)] border border-dashed border-border p-12 text-center text-fg-muted">
          No articles match that yet.
        </div>
      )}
    </div>
    </MotionConfig>
  );
}
