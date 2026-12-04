import type { LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Counter } from "@/components/motion/counter";

export type Stat = { Icon: LucideIcon; to: number; suffix?: string; label: string };

/** "In numbers" row with count-up figures, as on /editing. */
export function StatsStrip({ stats, label }: { stats: Stat[]; label: string }) {
  if (!stats.length) return null;
  return (
    <section aria-label={label} className="border-b border-border py-14">
      <Container>
        <dl className={`grid grid-cols-2 gap-y-10 ${stats.length >= 4 ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
          {stats.map(({ Icon, to, suffix = "", label }) => (
            <div key={label} className="flex flex-col-reverse items-center text-center">
              <dt className="mt-2 text-sm text-fg-muted">{label}</dt>
              <dd className="flex items-center gap-2 font-display text-4xl font-semibold sm:text-5xl">
                <Icon className="h-6 w-6 text-accent" aria-hidden />
                <Counter to={to} suffix={suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}

/** 45_200_000 → { to: 45, suffix: "M+" }, 820_000 → { to: 820, suffix: "K+" }. */
export function compactStat(n: number): { to: number; suffix: string } {
  if (n >= 1_000_000) return { to: Math.round(n / 1_000_000), suffix: "M+" };
  if (n >= 1_000) return { to: Math.round(n / 1_000), suffix: "K+" };
  return { to: n, suffix: "+" };
}
