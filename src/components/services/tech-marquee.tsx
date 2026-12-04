/** Infinite marquee of technologies (pure CSS; pauses on hover; static for reduced motion). */
export function TechMarquee({ items }: { items: string[] }) {
  if (!items.length) return null;
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 gap-3 pr-3">
      {items.map((t) => (
        <li key={t} className="whitespace-nowrap rounded-full border border-border px-5 py-2.5 font-display text-lg font-medium text-fg-muted">
          {t}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="group overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
      <div className="flex w-max motion-safe:animate-[marquee_40s_linear_infinite] motion-safe:group-hover:[animation-play-state:paused]">
        {row()}
        {row(true)}
      </div>
    </div>
  );
}
