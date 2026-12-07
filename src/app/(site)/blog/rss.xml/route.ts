import { getPublishedPosts } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { siteConfig } from "@/config/site";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RSS 2.0 feed: lets readers, aggregators (Feedly, Flipboard) and automations pick up new posts. */
export async function GET() {
  const [posts, { name }] = await Promise.all([getPublishedPosts(), getSettings()]);
  const items = posts
    .slice(0, 50)
    .map((p) => {
      const link = `${siteConfig.url}/blog/${p.slug}`;
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${esc(p.excerpt)}</description>
      <category>${esc(p.category)}</category>${p.publishedAt ? `\n      <pubDate>${p.publishedAt.toUTCString()}</pubDate>` : ""}${
        p.coverUrl ? `\n      <enclosure url="${esc(p.coverUrl)}" type="image/jpeg" length="0" />` : ""
      }
    </item>`;
    })
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(name)} Blog</title>
    <link>${siteConfig.url}/blog</link>
    <description>${esc(siteConfig.description)}</description>
    <language>en</language>
    <atom:link href="${siteConfig.url}/blog/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
