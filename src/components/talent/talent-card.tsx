import Link from "next/link";
import { ArrowUpRight, Users } from "lucide-react";
import { MediaImage } from "@/components/shared/media-image";
import { TiltCard } from "@/components/motion/tilt-card";
import { compactNumber } from "@/lib/list";
import { Equalizer } from "@/components/motion/equalizer";

export type TalentCardData = {
  slug: string;
  name: string;
  category: string;
  headline: string;
  imageUrl: string | null;
  reach: number;
  accent: string;
};

/** Portrait card: image zooms, details slide up, tilts toward the pointer. */
export function TalentCard({ t, priority }: { t: TalentCardData; priority?: boolean }) {
  return (
    <TiltCard className="rounded-[var(--radius-card)]">
      <Link
        href={`/talent/${t.slug}`}
        className="group/card relative block aspect-[3/4] overflow-hidden rounded-[var(--radius-card)] border border-border"
      >
        <MediaImage
          src={t.imageUrl}
          alt={t.name}
          accent={t.accent}
          priority={priority}
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
          className="absolute inset-0"
          imgClassName="transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover/card:scale-110"
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
        <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">
          <Equalizer when="card" barClassName="bg-white" className="h-2.5" />
          {t.category}
        </span>
        <span
          aria-hidden
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-black opacity-0 transition-all duration-500 group-hover/card:rotate-45 group-hover/card:opacity-100"
        >
          <ArrowUpRight className="h-5 w-5" />
        </span>
        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <h3 className="text-2xl font-semibold">{t.name}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-white/75 transition-[max-height,opacity] duration-500">{t.headline}</p>
          {t.reach > 0 && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-white/90">
              <Users className="h-3.5 w-3.5" aria-hidden /> {compactNumber(t.reach)} followers
            </p>
          )}
        </div>
      </Link>
    </TiltCard>
  );
}
