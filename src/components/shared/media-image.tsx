import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Image with a branded fallback: if no URL is set yet, shows a gradient in
 * the item's accent colour with initials, so layouts never look broken.
 */
export function MediaImage({
  src,
  alt,
  accent = "#ff5a36",
  label,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority,
  className,
  imgClassName,
}: {
  src?: string | null;
  alt: string;
  accent?: string;
  label?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  // Initials from real words only: "QuickCart (demo)" → "Q", "Riya Kapoor" → "RK".
  const initials = (label ?? alt)
    .replace(/\(.*?\)/g, "")
    .split(/\s+/)
    .filter((w) => /^[\p{L}\p{N}]/u.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  return (
    <div className={cn("relative overflow-hidden bg-bg-elevated", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn("object-cover", imgClassName)} />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className={cn("absolute inset-0 flex items-center justify-center [container-type:size]", imgClassName)}
          style={{
            background: `radial-gradient(120% 90% at 20% 10%, ${accent}cc, transparent 60%), radial-gradient(100% 80% at 90% 100%, ${accent}55, transparent 60%), linear-gradient(160deg, #1a1820, #0b0b0e)`,
          }}
        >
          {/* Scales with the box (container query units), from 64px thumbnails to full-bleed covers. */}
          <span className="font-display text-[min(28cqmin,7rem)] leading-none font-semibold tracking-tight text-white/85 mix-blend-overlay">
            {initials}
          </span>
        </div>
      )}
    </div>
  );
}
