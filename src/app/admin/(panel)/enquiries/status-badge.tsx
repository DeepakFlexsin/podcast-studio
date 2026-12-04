import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  new: "bg-accent text-accent-fg",
  contacted: "bg-sky-500/15 text-sky-500",
  won: "bg-emerald-500/15 text-emerald-500",
  lost: "bg-fg/10 text-fg-muted",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", styles[status] ?? styles.lost)}>
      {status}
    </span>
  );
}
