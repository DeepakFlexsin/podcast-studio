/** Helpers for video URLs (shared by server and client). */

/** YouTube / Vimeo link → privacy-friendly embed URL, or null. */
export function toEmbed(url: string | null | undefined): { src: string; thumb?: string } | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    let yt: string | null = null;
    if (host === "youtu.be") yt = u.pathname.slice(1);
    else if (host.endsWith("youtube.com")) {
      yt = u.searchParams.get("v") ?? u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{6,})/)?.[1] ?? null;
    }
    if (yt && /^[\w-]{6,20}$/.test(yt)) {
      return {
        src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1`,
        thumb: `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`,
      };
    }
    if (host === "vimeo.com" || host === "player.vimeo.com") {
      const id = u.pathname.match(/(\d{6,})/)?.[1];
      if (id) return { src: `https://player.vimeo.com/video/${id}?autoplay=1&title=0&byline=0` };
    }
  } catch {
    return null;
  }
  return null;
}

export const aspectClass = {
  vertical: "aspect-[9/16]",
  horizontal: "aspect-video",
  square: "aspect-square",
} as const;

export type VideoFormat = keyof typeof aspectClass;

/** 1500000 → "1.5M views" */
export function viewsLabel(n: number) {
  if (!n) return null;
  return `${new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n)} views`;
}
