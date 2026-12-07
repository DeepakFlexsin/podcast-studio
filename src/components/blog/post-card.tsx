import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { MediaImage } from "@/components/shared/media-image";
import { cn } from "@/lib/utils";

export type PostCardData = {
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  coverAlt: string | null;
  category: string;
  readMinutes: number;
  publishedAt: string | null;
};

export const formatDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso)) : "";

/** Blog card: cover zooms, arrow spins in, title underlines on hover. */
export function PostCard({ p, large, priority }: { p: PostCardData; large?: boolean; priority?: boolean }) {
  return (
    <Link
      href={`/blog/${p.slug}`}
      className={cn(
        "group/post relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg-elevated transition-[transform,box-shadow,border-color] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-fg/20 hover:shadow-[0_30px_80px_-40px_var(--accent)]",
        large && "lg:grid lg:grid-cols-[1.25fr_1fr]",
      )}
    >
      <div className={cn("relative overflow-hidden", large ? "aspect-[16/10] lg:aspect-auto lg:min-h-[26rem]" : "aspect-[16/10]")}>
        <MediaImage
          src={p.coverUrl}
          alt={p.coverAlt ?? ""}
          label={p.title}
          priority={priority}
          sizes={large ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
          className="absolute inset-0"
          imgClassName="transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover/post:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-black/50 px-3 py-1 text-xs font-medium text-white backdrop-blur">{p.category}</span>
      </div>
      <div className={cn("flex flex-1 flex-col p-6", large && "lg:justify-center lg:p-10")}>
        <p className="flex items-center gap-3 text-xs text-fg-muted">
          {p.publishedAt && <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>}
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden /> {p.readMinutes} min read
          </span>
        </p>
        <h3 className={cn("mt-3 font-semibold leading-tight", large ? "text-3xl sm:text-4xl" : "text-xl")}>
          <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover/post:bg-[length:100%_2px]">
            {p.title}
          </span>
        </h3>
        <p className={cn("mt-3 text-fg-muted", large ? "line-clamp-4 text-lg" : "line-clamp-3 text-sm")}>{p.excerpt}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-accent">
          Read article
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/post:-translate-y-0.5 group-hover/post:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
