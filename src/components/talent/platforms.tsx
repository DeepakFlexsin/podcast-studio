import type { SVGProps } from "react";
import { FacebookIcon, InstagramIcon, XIcon, YoutubeIcon } from "@/components/icons/social";

export type PlatformKey = "instagram" | "youtube" | "facebook" | "x";

export const PLATFORMS: Record<
  PlatformKey,
  { label: string; unit: string; color: string; Icon: (p: SVGProps<SVGSVGElement>) => React.ReactElement }
> = {
  instagram: { label: "Instagram", unit: "followers", color: "#E1306C", Icon: InstagramIcon },
  youtube: { label: "YouTube", unit: "subscribers", color: "#FF0033", Icon: YoutubeIcon },
  facebook: { label: "Facebook", unit: "followers", color: "#1877F2", Icon: FacebookIcon },
  x: { label: "X", unit: "followers", color: "#8b8b96", Icon: XIcon },
};

export const PLATFORM_KEYS = Object.keys(PLATFORMS) as PlatformKey[];

export type Channel = { platform: PlatformKey; url: string | null; followers: number | null };

/** "https://www.instagram.com/riya.k/" → "@riya.k" (null when the URL has no usable handle). */
export function handleFromUrl(url: string | null) {
  if (!url) return null;
  try {
    const parts = new URL(url).pathname.split("/").filter(Boolean);
    const skip = new Set(["c", "user", "channel", "profile.php", "pages"]);
    const seg = parts.find((p) => !skip.has(p));
    if (!seg) return null;
    const h = decodeURIComponent(seg).replace(/^@/, "");
    return h.length > 24 ? null : `@${h}`;
  } catch {
    return null;
  }
}

/** Channels a profile is actually on (has a link or a follower count), biggest first. */
export function toChannels(t: {
  instagram: string | null;
  youtube: string | null;
  facebook: string | null;
  x: string | null;
  instagramFollowers: number | null;
  youtubeSubscribers: number | null;
  facebookFollowers: number | null;
  xFollowers: number | null;
}): Channel[] {
  const all: Channel[] = [
    { platform: "instagram", url: t.instagram, followers: t.instagramFollowers },
    { platform: "youtube", url: t.youtube, followers: t.youtubeSubscribers },
    { platform: "facebook", url: t.facebook, followers: t.facebookFollowers },
    { platform: "x", url: t.x, followers: t.xFollowers },
  ];
  return all.filter((c) => c.url || c.followers).sort((a, b) => (b.followers ?? 0) - (a.followers ?? 0));
}

/** YouTube `/live/` links (or ones marked ?live) are shown as live streams. */
export const isLiveVideo = (url: string | null) => !!url && /\/live\/|[?&]live\b/i.test(url);
