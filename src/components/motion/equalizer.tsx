import { cn } from "@/lib/utils";

/** Bar heights (%) and phase offsets, so the bars move like speech rather than in lockstep. */
const BARS = [
  [55, -0.1],
  [100, -0.45],
  [70, -0.8],
  [90, -0.25],
  [45, -0.6],
] as const;

/**
 * Tiny podcast "voice" equalizer (CSS only, uses the `eq` keyframes).
 * `when` = which hover group makes it play; omit to play all the time.
 * Paused bars rest low, so the icon reads as "mic idle" until hovered.
 */
export function Equalizer({
  when,
  bars = 4,
  className,
  barClassName = "bg-accent",
}: {
  when?: "row" | "card";
  bars?: number;
  className?: string;
  barClassName?: string;
}) {
  const play =
    when === "row"
      ? "[animation-play-state:paused] group-hover/row:[animation-play-state:running]"
      : when === "card"
        ? "[animation-play-state:paused] group-hover/card:[animation-play-state:running]"
        : "";
  return (
    <span aria-hidden className={cn("inline-flex h-3 items-end gap-[2px]", className)}>
      {BARS.slice(0, bars).map(([h, delay], i) => (
        <span
          key={i}
          className={cn("w-[2px] origin-bottom rounded-full motion-safe:animate-[eq_0.9s_ease-in-out_infinite]", play, barClassName)}
          style={{ height: `${h}%`, animationDelay: `${delay}s` }}
        />
      ))}
    </span>
  );
}
