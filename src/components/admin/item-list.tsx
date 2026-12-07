import Link from "next/link";
import { ExternalLink, Pencil, Plus } from "lucide-react";
import { MediaImage } from "@/components/shared/media-image";
import { buttonClasses } from "@/components/ui/button";
import { FlagToggle } from "./row-actions";

export type ListItem = {
  id: string;
  title: string;
  subtitle: string;
  image: string | null;
  accent: string;
  published: boolean;
  featured: boolean;
  publicHref: string;
  warning?: string;
};

/** Shared admin list: cards on mobile, rows on desktop (no horizontal scrolling tables). */
export function ItemList({ model, items, newHref, editBase, noun }: {
  model: "talent" | "service" | "work" | "video" | "post";
  items: ListItem[];
  newHref: string;
  editBase: string;
  noun: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-fg-muted">
          {items.length} {items.length === 1 ? noun : `${noun}s`}
        </p>
        <Link href={newHref} className={buttonClasses({ size: "md" })}>
          <Plus className="h-4 w-4" aria-hidden /> Add {noun}
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-border p-12 text-center text-fg-muted">
          Nothing here yet. Click <strong className="text-fg">Add {noun}</strong> to create your first one.
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((it) => (
            <li
              key={it.id}
              className="flex flex-col gap-4 rounded-3xl border border-border bg-bg-elevated p-4 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <MediaImage src={it.image} alt="" label={it.title} accent={it.accent} sizes="64px" className="h-16 w-16 shrink-0 rounded-2xl" />
                <div className="min-w-0">
                  <Link href={`${editBase}/${it.id}`} className="block truncate font-semibold hover:text-accent">
                    {it.title}
                  </Link>
                  <p className="truncate text-sm text-fg-muted">{it.subtitle}</p>
                  {it.warning && <p className="text-xs font-medium text-amber-500">{it.warning}</p>}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <FlagToggle model={model} id={it.id} flag="published" value={it.published} label="Published" />
                <FlagToggle model={model} id={it.id} flag="featured" value={it.featured} label="Featured" />
                <Link
                  href={`${editBase}/${it.id}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm hover:border-fg/40"
                >
                  <Pencil className="h-4 w-4" aria-hidden /> Edit
                </Link>
                {it.published && (
                  <a
                    href={it.publicHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${it.title} on the website`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border text-fg-muted hover:text-fg"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden />
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
