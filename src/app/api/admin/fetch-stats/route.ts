import { SESSION_COOKIE, verifyToken } from "@/lib/auth-edge";

function youtubeLookup(url: string): Record<string, string> | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  if (!/(^|\.)youtube\.com$/i.test(u.hostname)) return null;
  const [first, second] = u.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  if (!first) return null;
  if (first.startsWith("@")) return { forHandle: first };
  if (first === "channel" && second) return { id: second };
  if (first === "user" && second) return { forUsername: second };
  return { forHandle: `@${first}` };
}

async function ytSubscribers(url: string): Promise<number | null> {
  const lookup = youtubeLookup(url);
  if (!lookup || !process.env.YOUTUBE_API_KEY) return null;
  const qs = new URLSearchParams({ part: "statistics", key: process.env.YOUTUBE_API_KEY, ...lookup });
  const res = await fetch(`https://www.googleapis.com/youtube/v3/channels?${qs}`, { cache: "no-store" });
  const body = await res.json();
  const s = body.items?.[0]?.statistics;
  if (!s || s.hiddenSubscriberCount) return null;
  return Number(s.subscriberCount);
}

async function igFollowers(url: string): Promise<number | null> {
  if (!process.env.INSTAGRAM_ACCESS_TOKEN || !process.env.INSTAGRAM_BUSINESS_ID) return null;
  try {
    const handle = new URL(url).pathname.split("/").filter(Boolean)[0];
    if (!handle) return null;
    const fields = `business_discovery.username(${handle}){followers_count}`;
    const qs = new URLSearchParams({ fields, access_token: process.env.INSTAGRAM_ACCESS_TOKEN });
    const res = await fetch(`https://graph.facebook.com/v21.0/${process.env.INSTAGRAM_BUSINESS_ID}?${qs}`, { cache: "no-store" });
    const body = await res.json();
    return body.business_discovery?.followers_count ?? null;
  } catch { return null; }
}

export async function POST(request: Request) {
  const cookie = request.headers.get("cookie") ?? "";
  const token = cookie.split(";").map((c) => c.trim()).find((c) => c.startsWith(`${SESSION_COOKIE}=`))?.slice(SESSION_COOKIE.length + 1);
  if (!(await verifyToken(token))) return Response.json({ error: "Not signed in" }, { status: 401 });

  const { youtube, instagram } = await request.json();
  const [youtubeSubscribers, instagramFollowers] = await Promise.all([
    youtube ? ytSubscribers(youtube) : Promise.resolve(null),
    instagram ? igFollowers(instagram) : Promise.resolve(null),
  ]);

  return Response.json({ youtubeSubscribers, instagramFollowers });
}
