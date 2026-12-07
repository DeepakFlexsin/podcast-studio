"use client";

import Link from "next/link";
import { AnimatePresence, LayoutGroup, MotionConfig, animate, motion, useInView, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  Eye,
  Languages,
  MapPin,
  Play,
  Search,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { useCallback, useDeferredValue, useEffect, useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { MediaImage } from "@/components/shared/media-image";
import { lockScroll } from "@/components/providers/smooth-scroll";
import { compactNumber } from "@/lib/list";
import { cn, formatINR } from "@/lib/utils";
import { toEmbed } from "@/lib/video";
import { PLATFORMS, PLATFORM_KEYS, handleFromUrl, isLiveVideo, type Channel, type PlatformKey } from "./platforms";

export type RosterTalent = {
  slug: string;
  name: string;
  category: string;
  headline: string;
  imageUrl: string | null;
  accent: string;
  location: string | null;
  languages: string | null;
  reach: number;
  featured: boolean;
  startingPrice: number | null;
  channels: Channel[];
  engagementRate: number | null;
  avgViews: number | null;
  videoUrl: string | null;
  audience: string | null;
  offerings: string[];
};

type SortKey = "featured" | "reach" | "engagement" | "views" | "price";
const SORTS: { key: SortKey; label: string }[] = [
  { key: "featured", label: "Recommended" },
  { key: "reach", label: "Most followers" },
  { key: "engagement", label: "Highest engagement" },
  { key: "views", label: "Most views" },
  { key: "price", label: "Lowest price" },
];

const EASE = [0.16, 1, 0.3, 1] as const;

const followersOn = (t: RosterTalent, p: PlatformKey | "all") =>
  p === "all" ? t.reach : (t.channels.find((c) => c.platform === p)?.followers ?? 0);

/**
 * The whole roster as one list: every row shows where the person posts, how
 * big each audience is, engagement, average views, price and their latest
 * video. Category, platform, sort and search all re-flow the list in place.
 */
export function TalentRoster({ talent }: { talent: RosterTalent[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [platform, setPlatform] = useState<PlatformKey | "all">("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [open, setOpen] = useState<string | null>(null);
  const [playing, setPlaying] = useState<RosterTalent | null>(null);
  const q = useDeferredValue(query.trim().toLowerCase());

  const categories = useMemo(() => ["All", ...Array.from(new Set(talent.map((t) => t.category))).sort()], [talent]);
  const platformsInUse = useMemo(
    () => PLATFORM_KEYS.filter((p) => talent.some((t) => t.channels.some((c) => c.platform === p))),
    [talent],
  );

  const results = useMemo(() => {
    const list = talent.filter(
      (t) =>
        (category === "All" || t.category === category) &&
        (platform === "all" || t.channels.some((c) => c.platform === platform)) &&
        (!q || `${t.name} ${t.category} ${t.headline} ${t.location ?? ""}`.toLowerCase().includes(q)),
    );
    const by: Record<SortKey, ((a: RosterTalent, b: RosterTalent) => number) | null> = {
      featured: null,
      reach: (a, b) => followersOn(b, platform) - followersOn(a, platform),
      engagement: (a, b) => (b.engagementRate ?? -1) - (a.engagementRate ?? -1),
      views: (a, b) => (b.avgViews ?? -1) - (a.avgViews ?? -1),
      price: (a, b) => (a.startingPrice ?? Infinity) - (b.startingPrice ?? Infinity),
    };
    const cmp = by[sort];
    return cmp ? [...list].sort(cmp) : list;
  }, [talent, category, platform, q, sort]);

  const combined = results.reduce((n, t) => n + followersOn(t, platform), 0);
  const filtered = category !== "All" || platform !== "all" || !!q;
  const reset = () => {
    setCategory("All");
    setPlatform("all");
    setQuery("");
  };

  return (
    <MotionConfig reducedMotion="user">
    <div>
      {/* Filter bar: sticks under the navbar while scrolling the list. */}
      <div className="relative z-20 -mx-2 rounded-[1.75rem] border border-border bg-bg/80 p-2 shadow-[0_20px_60px_-30px_rgb(0_0_0/0.5)] backdrop-blur-xl lg:sticky lg:top-24">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <LayoutGroup id="roster-cats">
            <div role="group" aria-label="Filter by category" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 lg:flex-1">
              {categories.map((c) => (
                <Chip key={c} active={c === category} onClick={() => setCategory(c)} layoutId="roster-cat">
                  {c}
                </Chip>
              ))}
            </div>
          </LayoutGroup>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1 lg:w-64 lg:flex-none">
              <label htmlFor="roster-search" className="sr-only">
                Search talent
              </label>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" aria-hidden />
              <input
                id="roster-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Name, niche or city"
                className="h-11 w-full rounded-full border border-border bg-bg-elevated pl-10 pr-9 text-sm focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full hover:bg-fg/10"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              )}
            </div>
            <label className="relative">
              <span className="sr-only">Sort by</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-11 w-full appearance-none rounded-full border border-border bg-bg-elevated pl-4 pr-9 text-sm font-medium focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
              >
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" aria-hidden />
            </label>
          </div>
        </div>

        {platformsInUse.length > 0 && (
          <LayoutGroup id="roster-platforms">
            <div role="group" aria-label="Filter by platform" className="no-scrollbar mt-2 flex gap-1 overflow-x-auto border-t border-border px-1 pt-2">
              <Chip active={platform === "all"} onClick={() => setPlatform("all")} layoutId="roster-platform" small>
                All platforms
              </Chip>
              {platformsInUse.map((p) => {
                const { label, Icon, color } = PLATFORMS[p];
                return (
                  <Chip key={p} active={platform === p} onClick={() => setPlatform(p)} layoutId="roster-platform" small>
                    <Icon width={14} height={14} style={{ color: platform === p ? undefined : color }} />
                    {label}
                  </Chip>
                );
              })}
            </div>
          </LayoutGroup>
        )}
      </div>

      {/* Live summary of the current selection. */}
      <p role="status" aria-atomic="true" className="sr-only">
        {results.length} {results.length === 1 ? "profile" : "profiles"}
        {category !== "All" && ` in ${category}`}
        {platform !== "all" && ` on ${PLATFORMS[platform].label}`}
        {combined > 0 && `, ${compactNumber(combined)} ${platform === "youtube" ? "subscribers" : "followers"} combined`}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-1 text-sm text-fg-muted">
        <p aria-hidden>
          <span className="font-semibold text-fg">{results.length}</span> {results.length === 1 ? "profile" : "profiles"}
          {category !== "All" && ` in ${category}`}
          {platform !== "all" && ` on ${PLATFORMS[platform].label}`}
          {combined > 0 && (
            <>
              {" "}· <RollingNumber value={combined} className="font-semibold text-fg" />{" "}
              {platform === "youtube" ? "subscribers" : "followers"} combined
            </>
          )}
        </p>
        {filtered && (
          <button type="button" onClick={reset} className="inline-flex items-center gap-1 font-medium text-accent hover:underline">
            <X className="h-3.5 w-3.5" aria-hidden /> Clear filters
          </button>
        )}
      </div>

      {/* Column labels (desktop). */}
      <div
        aria-hidden
        className="mt-4 hidden grid-cols-[2.5rem_minmax(0,1.5fr)_minmax(0,1.35fr)_6.5rem_6rem_7rem_6.5rem] items-center gap-5 px-5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-fg-muted xl:grid"
      >
        <span>#</span>
        <span>Talent</span>
        <span>Platforms &amp; audience</span>
        <span>Engagement</span>
        <span>Avg views</span>
        <span>From</span>
        <span className="text-right">Video</span>
      </div>

      <motion.ol layout className="mt-3 flex flex-col gap-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {results.map((t, i) => (
            <RosterRow
              key={t.slug}
              t={t}
              rank={i + 1}
              highlight={platform}
              expanded={open === t.slug}
              onToggle={() => setOpen((s) => (s === t.slug ? null : t.slug))}
              onPlay={() => setPlaying(t)}
            />
          ))}
        </AnimatePresence>
      </motion.ol>

      {results.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 rounded-[var(--radius-card)] border border-dashed border-border p-12 text-center"
        >
          <p className="text-lg font-medium">No one matches that yet.</p>
          <p className="mt-2 text-fg-muted">
            Tell us who you&apos;re looking for. We work with far more talent than we list publicly.
          </p>
          <button type="button" onClick={reset} className="mt-5 text-sm font-semibold text-accent hover:underline">
            Show everyone
          </button>
        </motion.div>
      )}

      <AnimatePresence>{playing && <VideoModal key="video" t={playing} onClose={() => setPlaying(null)} />}</AnimatePresence>
    </div>
    </MotionConfig>
  );
}

/* ------------------------------------------------------------------ */

function Chip({
  active,
  onClick,
  layoutId,
  small,
  children,
}: {
  active: boolean;
  onClick: () => void;
  layoutId: string;
  small?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-colors",
        small ? "h-9 px-3.5 text-xs after:absolute after:-inset-y-1 after:inset-x-0 after:content-['']" : "h-11 px-5 text-sm",
        active ? "text-accent-fg" : "text-fg-muted hover:bg-fg/5 hover:text-fg",
      )}
    >
      {active && (
        <motion.span
          layoutId={layoutId}
          className="absolute inset-0 -z-10 rounded-full bg-accent"
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
        />
      )}
      {children}
    </button>
  );
}

/** Compact number that rolls to its new value whenever it changes. */
function RollingNumber({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const prev = useRef(value);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.textContent = compactNumber(value);
      return;
    }
    const c = animate(prev.current, value, {
      duration: 0.9,
      ease: EASE,
      onUpdate: (v) => (el.textContent = compactNumber(v)),
    });
    prev.current = value;
    return () => c.stop();
  }, [value, reduce]);
  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {compactNumber(value)}
    </span>
  );
}

function engagementTier(er: number) {
  if (er >= 6) return { label: "Excellent", tone: "text-emerald-500" };
  if (er >= 3) return { label: "Strong", tone: "text-sky-500" };
  return { label: "Average", tone: "text-fg-muted" };
}

/* ------------------------------------------------------------------ */

function RosterRow({
  t,
  rank,
  highlight,
  expanded,
  onToggle,
  onPlay,
}: {
  t: RosterTalent;
  rank: number;
  highlight: PlatformKey | "all";
  expanded: boolean;
  onToggle: () => void;
  onPlay: () => void;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-8% 0px" });
  const panelId = useId();
  const live = isLiveVideo(t.videoUrl);
  const thumb = toEmbed(t.videoUrl)?.thumb;
  const total = t.channels.reduce((n, c) => n + (c.followers ?? 0), 0);
  const tier = t.engagementRate != null ? engagementTier(t.engagementRate) : null;

  // Cursor-following glow.
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.li
      layout={reduce ? false : "position"}
      initial={reduce ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-6% 0px" }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2, ease: "easeIn" } }}
      transition={{ duration: 0.6, ease: EASE, delay: rank <= 6 ? (rank - 1) * 0.04 : 0 }}
      // Keep keyboard-focused rows clear of the sticky filter bar (desktop).
      className="lg:scroll-mt-56"
    >
      <article
        ref={ref}
        onPointerMove={onPointerMove}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest("a,button")) onToggle();
        }}
        className={cn(
          "group/row relative cursor-pointer overflow-hidden rounded-[var(--radius-card)] border bg-bg-elevated transition-[border-color,box-shadow,transform] duration-500 ease-[var(--ease-out-expo)]",
          "hover:-translate-y-0.5 hover:shadow-[0_24px_60px_-30px_var(--row-accent)]",
          expanded ? "border-[var(--row-accent)]" : "border-border hover:border-fg/20",
        )}
        style={{ "--row-accent": t.accent } as React.CSSProperties}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/row:opacity-100"
          style={{
            background: `radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, ${t.accent} 14%, transparent), transparent 70%)`,
          }}
        />

        <div className="relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-4 p-4 sm:p-5 xl:grid-cols-[2.5rem_minmax(0,1.5fr)_minmax(0,1.35fr)_6.5rem_6rem_7rem_6.5rem] xl:gap-5">
          {/* Rank */}
          <span className="hidden font-mono text-sm text-fg-muted transition-colors group-hover/row:text-[var(--row-accent)] xl:block">
            {String(rank).padStart(2, "0")}
          </span>

          {/* Identity */}
          <div className="col-span-2 flex min-w-0 items-center gap-4 xl:col-span-1">
            <Avatar t={t} live={live} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-lg font-semibold leading-tight">
                  <Link href={`/talent/${t.slug}`} className="hover:text-[var(--row-accent)]">
                    {t.name}
                  </Link>
                </h3>
                {t.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-accent">
                    <Sparkles className="h-3 w-3" aria-hidden /> Top pick
                  </span>
                )}
              </div>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-fg-muted">
                <span className="font-medium" style={{ color: t.accent }}>
                  {t.category}
                </span>
                {t.location && (
                  <span className="inline-flex items-center gap-0.5">
                    <MapPin className="h-3 w-3" aria-hidden /> {t.location}
                  </span>
                )}
              </p>
              <p className="mt-1 line-clamp-1 text-sm text-fg-muted">{t.headline}</p>
            </div>
          </div>

          {/* Platforms */}
          <div className="col-span-2 min-w-0 xl:col-span-1">
            {t.channels.length > 0 ? (
              <>
                <ul className="flex flex-wrap gap-1.5" aria-label={`${t.name}'s social channels`}>
                  {t.channels.map((c, i) => (
                    <PlatformPill key={c.platform} c={c} name={t.name} dim={highlight !== "all" && highlight !== c.platform} index={i} inView={inView} />
                  ))}
                </ul>
                {total > 0 && <SplitBar channels={t.channels} total={total} inView={inView} />}
              </>
            ) : (
              <p className="inline-flex items-center gap-1.5 text-sm text-fg-muted">
                <Users className="h-4 w-4" aria-hidden />
                {t.reach > 0 ? `${compactNumber(t.reach)} followers` : "Audience on request"}
              </p>
            )}
          </div>

          {/* Stats: a 3-up strip on mobile, columns on desktop. */}
          <dl className="col-span-2 grid grid-cols-3 gap-3 rounded-2xl bg-fg/[0.03] p-3 xl:contents">
            <Stat label="Engagement">
              {t.engagementRate != null ? (
                <>
                  <span className="font-display text-lg font-semibold tabular-nums">{t.engagementRate.toFixed(1)}%</span>
                  <Meter value={Math.min(t.engagementRate / 10, 1)} inView={inView} color={t.accent} />
                  <span className={cn("mt-1 block text-[0.65rem] font-semibold uppercase tracking-wider", tier!.tone)}>{tier!.label}</span>
                </>
              ) : (
                <span className="text-sm text-fg-muted">n/a</span>
              )}
            </Stat>
            <Stat label="Avg views">
              {t.avgViews ? (
                <span className="inline-flex items-center gap-1 font-display text-lg font-semibold tabular-nums">
                  <Eye className="h-4 w-4 text-fg-muted" aria-hidden />
                  {compactNumber(t.avgViews)}
                </span>
              ) : (
                <span className="text-sm text-fg-muted">n/a</span>
              )}
            </Stat>
            <Stat label="From">
              <span className={cn("font-display font-semibold tabular-nums", t.startingPrice ? "text-lg" : "text-sm text-fg-muted")}>
                {t.startingPrice ? formatINR(t.startingPrice) : "On request"}
              </span>
            </Stat>
          </dl>

          {/* Video + expand */}
          <div className="col-span-2 flex items-center justify-end gap-2 xl:col-span-1">
            {t.videoUrl ? (
              <button
                type="button"
                onClick={onPlay}
                aria-label={`Play ${t.name}'s ${live ? "live stream" : "latest video"}`}
                className="group/play relative flex h-12 items-center overflow-hidden rounded-xl border border-border bg-black text-white"
              >
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb} alt="" loading="lazy" className="h-12 w-[4.5rem] object-cover opacity-80 transition-transform duration-700 group-hover/play:scale-110" />
                ) : (
                  <span className="h-12 w-12" />
                )}
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-black transition-transform duration-300 group-hover/play:scale-110">
                    <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden />
                  </span>
                </span>
                {live && (
                  <span className="absolute left-1 top-1 rounded bg-red-600 px-1 text-[0.55rem] font-bold leading-4">LIVE</span>
                )}
              </button>
            ) : null}
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={expanded}
              aria-controls={panelId}
              aria-label={expanded ? `Hide details for ${t.name}` : `Show details for ${t.name}`}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border transition-colors hover:border-[var(--row-accent)]"
            >
              <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>
                <ChevronDown className="h-5 w-5" aria-hidden />
              </motion.span>
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div
              id={panelId}
              key="panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="relative overflow-hidden"
            >
              <Details t={t} />
            </motion.div>
          )}
        </AnimatePresence>
      </article>
    </motion.li>
  );
}

function Avatar({ t, live }: { t: RosterTalent; live: boolean }) {
  return (
    <div className="relative h-16 w-16 shrink-0 sm:h-[4.5rem] sm:w-[4.5rem]">
      {/* Rotating gradient ring in the talent's accent colour. */}
      <span
        aria-hidden
        className="absolute -inset-[3px] rounded-[1.35rem] opacity-60 transition-opacity duration-500 group-hover/row:opacity-100 motion-safe:animate-[spin_6s_linear_infinite]"
        style={{ background: `conic-gradient(from 0deg, ${t.accent}, transparent 40%, ${t.accent} 70%, transparent)` }}
      />
      <div className="relative h-full w-full overflow-hidden rounded-[1.2rem] border-2 border-bg-elevated bg-bg">
        <MediaImage
          src={t.imageUrl}
          alt=""
          label={t.name}
          accent={t.accent}
          sizes="80px"
          className="absolute inset-0"
          imgClassName="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover/row:scale-110"
        />
      </div>
      {live && (
        <span className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-red-600 px-1.5 py-0.5 text-[0.55rem] font-bold text-white shadow">
          <span className="h-1.5 w-1.5 rounded-full bg-white motion-safe:animate-pulse" /> LIVE
        </span>
      )}
    </div>
  );
}

function PlatformPill({ c, name, dim, index, inView }: { c: Channel; name: string; dim: boolean; index: number; inView: boolean }) {
  const { label, unit, color, Icon } = PLATFORMS[c.platform];
  const handle = handleFromUrl(c.url);
  const body = (
    <>
      <Icon width={14} height={14} style={{ color }} />
      <span className="font-semibold tabular-nums">{c.followers ? compactNumber(c.followers) : label}</span>
      {handle && <span className="hidden max-w-[7rem] truncate text-fg-muted 2xl:inline">{handle}</span>}
      {c.url && <ArrowUpRight className="h-3 w-3 text-fg-muted transition-transform group-hover/pill:-translate-y-0.5 group-hover/pill:translate-x-0.5" aria-hidden />}
    </>
  );
  const cls = cn(
    "group/pill relative inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-bg px-3 text-xs transition-[opacity,border-color,background] duration-300",
    c.url && "after:absolute after:-inset-y-1 after:inset-x-0 after:content-['']",
    dim && "opacity-35",
    c.url && "hover:border-[var(--pill)] hover:bg-[color-mix(in_oklab,var(--pill)_10%,transparent)]",
  );
  const title = `${label}${handle ? ` ${handle}` : ""}${c.followers ? `: ${c.followers.toLocaleString("en-IN")} ${unit}` : ""}`;
  return (
    <motion.li
      initial={{ opacity: 0, scale: 0.6 }}
      animate={inView ? { opacity: 1, scale: 1 } : undefined}
      transition={{ type: "spring", stiffness: 380, damping: 22, delay: 0.25 + index * 0.07 }}
      style={{ "--pill": color } as React.CSSProperties}
    >
      {c.url ? (
        <a href={c.url} target="_blank" rel="noopener noreferrer" title={title} aria-label={`${name} on ${title}`} className={cls}>
          {body}
        </a>
      ) : (
        <span title={title} className={cls}>
          {body}
          <span className="sr-only">
            {" "}
            {unit} on {label}
          </span>
        </span>
      )}
    </motion.li>
  );
}

/** Stacked bar: how the audience splits across platforms. */
function SplitBar({ channels, total, inView }: { channels: Channel[]; total: number; inView: boolean }) {
  return (
    <div aria-hidden className="mt-2.5 flex h-1.5 w-full max-w-xs gap-0.5 overflow-hidden rounded-full bg-fg/5">
      {channels.map((c, i) =>
        c.followers ? (
          <span key={c.platform} className="h-full" style={{ width: `${(c.followers / total) * 100}%` }}>
            <motion.span
              className="block h-full origin-left rounded-full"
              style={{ background: PLATFORMS[c.platform].color }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: inView ? 1 : 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.3 + i * 0.12 }}
            />
          </span>
        ) : null,
      )}
    </div>
  );
}

function Meter({ value, inView, color }: { value: number; inView: boolean; color: string }) {
  return (
    <span aria-hidden className="mt-1 block h-1 w-full max-w-[5rem] overflow-hidden rounded-full bg-fg/10">
      <motion.span
        className="block h-full origin-left rounded-full"
        style={{ background: color, width: `${value * 100}%` }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: inView ? 1 : 0 }}
        transition={{ duration: 1, ease: EASE, delay: 0.4 }}
      />
    </span>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[0.65rem] font-semibold uppercase tracking-wider text-fg-muted xl:sr-only">{label}</dt>
      <dd className="mt-0.5 xl:mt-0">{children}</dd>
    </div>
  );
}

function Details({ t }: { t: RosterTalent }) {
  const stagger = { animate: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } };
  const item = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };
  return (
    <motion.div
      variants={stagger}
      initial="initial"
      animate="animate"
      className="grid gap-6 border-t border-border px-4 pb-6 pt-5 sm:px-5 lg:grid-cols-[1.2fr_1fr_auto] xl:pl-[4.75rem]"
    >
      <motion.div variants={item}>
        <p className="text-sm leading-relaxed text-fg-muted">{t.headline}</p>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          {t.reach > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-fg-muted" aria-hidden />
              <strong className="tabular-nums">{t.reach.toLocaleString("en-IN")}</strong> total reach
            </span>
          )}
          {t.languages && (
            <span className="inline-flex items-center gap-1.5">
              <Languages className="h-4 w-4 text-fg-muted" aria-hidden /> {t.languages}
            </span>
          )}
          {t.audience && (
            <span className="inline-flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-fg-muted" aria-hidden /> {t.audience}
            </span>
          )}
        </div>
      </motion.div>

      {t.offerings.length > 0 && (
        <motion.div variants={item}>
          <p className="text-[0.65rem] font-semibold uppercase tracking-wider text-fg-muted">Available for</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {t.offerings.map((o) => (
              <li key={o} className="rounded-full border border-border px-3 py-1 text-xs">
                {o}
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      <motion.div variants={item} className="flex flex-wrap items-start gap-2 lg:flex-col lg:items-stretch">
        <Link
          href={`/talent/${t.slug}/book`}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-fg transition-shadow hover:shadow-[0_10px_40px_-10px_var(--accent)]"
        >
          Book now
        </Link>
        <Link
          href={`/talent/${t.slug}`}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-border px-5 text-sm font-semibold hover:border-fg/40"
        >
          Full profile <ArrowUpRight className="h-4 w-4" aria-hidden />
        </Link>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */

function VideoModal({ t, onClose }: { t: RosterTalent; onClose: () => void }) {
  const embed = toEmbed(t.videoUrl);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const live = isLiveVideo(t.videoUrl);
  const close = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    lockScroll(true);
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab" || !dialog.current) return;
      // Keep Tab inside the dialog.
      const f = dialog.current.querySelectorAll<HTMLElement>("a[href], button, iframe");
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      prev?.focus?.();
    };
  }, [close]);

  return (
    <motion.div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={`${t.name}: ${live ? "live stream" : "latest video"}`}
      data-lenis-prevent
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.3 } }}
      exit={{ opacity: 0, transition: { duration: 0.18 } }}
    >
      <div aria-hidden className="absolute inset-0 bg-black/85 backdrop-blur-xl" onClick={close} />
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10, transition: { duration: 0.18, ease: "easeIn" } }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="relative w-full max-w-5xl text-white"
      >
        <div className="relative aspect-video overflow-hidden rounded-[1.5rem] bg-black shadow-2xl shadow-black/60">
          {embed ? (
            <iframe
              src={embed.src}
              title={`${t.name}: ${live ? "live stream" : "latest video"}`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          ) : (
            <a href={t.videoUrl!} target="_blank" rel="noopener noreferrer" className="absolute inset-0 flex items-center justify-center gap-2 text-lg font-semibold">
              Open video <ArrowUpRight className="h-5 w-5" aria-hidden />
            </a>
          )}
        </div>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: t.accent }}>
              {live ? "Live now" : "Latest video"}
            </p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">{t.name}</h2>
          </div>
          <Link
            href={`/talent/${t.slug}/book`}
            onClick={close}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-fg"
          >
            Book {t.name.split(" ")[0]}
          </Link>
        </div>
      </motion.div>
      <button
        ref={closeBtn}
        type="button"
        onClick={close}
        aria-label="Close video"
        className="fixed right-4 top-4 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur hover:bg-white/20"
      >
        <X className="h-5 w-5" aria-hidden />
      </button>
    </motion.div>
  );
}
