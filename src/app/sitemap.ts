import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteConfig } from "@/config/site";

const url = (path: string) => `${siteConfig.url}${path}`;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [talent, services, works, posts] = await Promise.all([
    db.talent.findMany({ where: { published: true, consent: true }, select: { slug: true, updatedAt: true } }),
    db.service.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.work.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    db.post.findMany({ where: { published: true, noindex: false, canonicalUrl: null }, select: { slug: true, updatedAt: true, coverUrl: true }, orderBy: { updatedAt: "desc" } }),
  ]);

  const now = new Date();

  const statics: MetadataRoute.Sitemap = [
    { url: url("/"),        lastModified: now, changeFrequency: "weekly",  priority: 1.0 },
    { url: url("/talent"),  lastModified: now, changeFrequency: "weekly",  priority: 0.9 },
    { url: url("/services"),lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: url("/editing"), lastModified: now, changeFrequency: "weekly",  priority: 0.8 },
    { url: url("/work"),    lastModified: now, changeFrequency: "weekly",  priority: 0.8 },
    { url: url("/blog"),    lastModified: posts[0]?.updatedAt ?? now, changeFrequency: "daily", priority: 0.8 },
    { url: url("/contact"), lastModified: now, changeFrequency: "yearly",  priority: 0.7 },
  ];

  const talentUrls: MetadataRoute.Sitemap = talent.map((t) => ({
    url: url(`/talent/${t.slug}`),
    lastModified: t.updatedAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const serviceUrls: MetadataRoute.Sitemap = services.map((s) => ({
    url: url(`/services/${s.slug}`),
    lastModified: s.updatedAt,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const workUrls: MetadataRoute.Sitemap = works.map((w) => ({
    url: url(`/work/${w.slug}`),
    lastModified: w.updatedAt,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const postUrls: MetadataRoute.Sitemap = posts.map((p) => ({
    url: url(`/blog/${p.slug}`),
    lastModified: p.updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
    ...(p.coverUrl ? { images: [p.coverUrl] } : {}),
  }));

  return [...statics, ...talentUrls, ...serviceUrls, ...workUrls, ...postUrls];
}
