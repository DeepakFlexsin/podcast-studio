import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ServiceIcon } from "@/components/shared/service-icon";
import { formatINR } from "@/lib/utils";

export type ServiceCardData = {
  slug: string;
  title: string;
  summary: string;
  icon: string;
  startingPrice: number | null;
  priceNote: string | null;
};

/** Service card with an accent fill that sweeps up from the bottom on hover. */
export function ServiceCard({ s, href }: { s: ServiceCardData; href: string }) {
  return (
    <Link
      href={href}
      aria-label={`${s.title}: get a quote`}
      className="group relative flex h-full flex-col justify-between gap-10 overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg-elevated p-7 transition-[border-color,transform] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-accent/50"
    >
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-0 bg-gradient-to-t from-accent/15 to-transparent transition-[height] duration-700 ease-[var(--ease-out-expo)] group-hover:h-full"
      />
      <div className="relative flex items-start justify-between">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
          <ServiceIcon name={s.icon} className="h-6 w-6" />
        </span>
        <ArrowUpRight
          aria-hidden
          className="h-5 w-5 text-fg-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent"
        />
      </div>
      <div className="relative">
        <h3 className="text-2xl font-semibold">{s.title}</h3>
        <p className="mt-3 text-fg-muted">{s.summary}</p>
        <p className="mt-6 text-sm">
          {s.startingPrice ? (
            <>
              <span className="text-fg-muted">From </span>
              <span className="font-semibold">{formatINR(s.startingPrice)}</span>
              {s.priceNote && <span className="text-fg-muted"> {s.priceNote}</span>}
            </>
          ) : (
            <span className="text-fg-muted">Custom quote</span>
          )}
        </p>
      </div>
    </Link>
  );
}
