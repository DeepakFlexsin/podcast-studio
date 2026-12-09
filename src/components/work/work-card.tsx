import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MediaImage } from "@/components/shared/media-image";
import { categoryLabels, type Category } from "@/config/categories";

export type WorkCardData = {
  slug: string;
  title: string;
  client: string;
  category: string;
  year: number;
  summary: string;
  coverUrl: string | null;
  accent: string;
};

/** Simple image card (used in related-work rows and the home page). */
export function WorkCard({ w }: { w: WorkCardData }) {
  return (
    <Link href={`/development/${w.slug}`} className="group block">
      <div className="relative aspect-[16/11] overflow-hidden rounded-[var(--radius-card)] border border-border">
        <MediaImage
          src={w.coverUrl}
          alt={w.title}
          label={w.client}
          accent={w.accent}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="absolute inset-0"
          imgClassName="transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-105"
        />
        <span className="absolute left-4 top-4 rounded-full bg-black/45 px-3 py-1 text-xs font-medium text-white backdrop-blur">
          {categoryLabels[w.category as Category] ?? w.category}
        </span>
      </div>
      <div className="mt-5 flex items-start justify-between gap-6">
        <div>
          <h3 className="text-2xl font-semibold transition-colors group-hover:text-accent">{w.title}</h3>
          <p className="mt-2 text-fg-muted">{w.summary}</p>
        </div>
        <ArrowUpRight className="mt-1 h-6 w-6 shrink-0 text-fg-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" aria-hidden />
      </div>
    </Link>
  );
}
