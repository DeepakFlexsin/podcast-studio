import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Rounded, bordered tile for bento grids. Lifts slightly on hover. */
export function BentoCard({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "grain relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg-elevated p-6 transition-[transform,border-color] duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-fg/25 sm:p-8",
        className,
      )}
      {...props}
    />
  );
}
