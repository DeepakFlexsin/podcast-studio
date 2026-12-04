import Link from "next/link";
import { cn } from "@/lib/utils";

/** Wordmark with an animated "on-air" dot. */
export function Logo({ name, className }: { name: string; className?: string }) {
  return (
    <Link
      href="/"
      aria-label={`${name}, home`}
      className={cn("group inline-flex items-center gap-2 font-display text-xl font-semibold tracking-tight", className)}
    >
      <span aria-hidden className="relative flex h-3 w-3">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
        <span className="relative inline-flex h-3 w-3 rounded-full bg-accent" />
      </span>
      {name}
    </Link>
  );
}
