import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";

/**
 * Public, cached reads. Each is tagged; admin server actions call
 * updateTag("talent" | "services" | "work") so edits show up instantly.
 */

export const TAGS = { talent: "talent", services: "services", work: "work", videos: "videos", faqs: "faqs", blog: "blog" } as const;

/** The one-liner is optional in admin; fall back to the category so cards never show a blank line. */
const withHeadline = <T extends { headline: string; category: string }>(t: T): T => ({ ...t, headline: t.headline.trim() || t.category });

export async function getPublishedTalent() {
  "use cache";
  cacheTag(TAGS.talent);
  cacheLife("days");
  const rows = await db.talent.findMany({
    where: { published: true, consent: true },
    orderBy: [{ featured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
  });
  return rows.map(withHeadline);
}

export async function getTalentBySlug(slug: string) {
  "use cache";
  cacheTag(TAGS.talent);
  cacheLife("days");
  const t = await db.talent.findFirst({ where: { slug, published: true, consent: true } });
  return t && withHeadline(t);
}

export async function getPublishedServices() {
  "use cache";
  cacheTag(TAGS.services);
  cacheLife("days");
  return db.service.findMany({ where: { published: true }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
}

export async function getServiceBySlug(slug: string) {
  "use cache";
  cacheTag(TAGS.services);
  cacheLife("days");
  return db.service.findFirst({ where: { slug, published: true } });
}

export async function getPublishedWork() {
  "use cache";
  cacheTag(TAGS.work);
  cacheLife("days");
  return db.work.findMany({
    where: { published: true },
    orderBy: [{ featured: "desc" }, { order: "asc" }, { year: "desc" }],
  });
}

export async function getWorkBySlug(slug: string) {
  "use cache";
  cacheTag(TAGS.work);
  cacheLife("days");
  return db.work.findFirst({ where: { slug, published: true } });
}

export async function getPublishedVideos() {
  "use cache";
  cacheTag(TAGS.videos);
  cacheLife("days");
  return db.video.findMany({
    where: { published: true },
    orderBy: [{ featured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
  });
}

/** FAQs for one page ("home", "talent", ...), in admin order. */
export async function getFaqs(page: string) {
  "use cache";
  cacheTag(TAGS.faqs);
  cacheLife("days");
  return db.faq.findMany({
    where: { page, published: true },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: { id: true, question: true, answer: true },
  });
}

const postCard = {
  slug: true,
  title: true,
  excerpt: true,
  coverUrl: true,
  coverAlt: true,
  category: true,
  tags: true,
  author: true,
  readMinutes: true,
  featured: true,
  publishedAt: true,
  updatedAt: true,
} as const;

/** Published posts, newest first (cards only, no body). */
export async function getPublishedPosts() {
  "use cache";
  cacheTag(TAGS.blog);
  cacheLife("hours");
  return db.post.findMany({
    where: { published: true },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: postCard,
  });
}

export async function getPostBySlug(slug: string) {
  "use cache";
  cacheTag(TAGS.blog);
  cacheLife("hours");
  return db.post.findFirst({ where: { slug, published: true } });
}

/** generateStaticParams must return ≥1 entry with Cache Components; fall back to a placeholder that 404s. */
export async function slugParams(kind: "talent" | "services" | "work" | "blog") {
  const rows =
    kind === "blog"
      ? await db.post.findMany({ where: { published: true }, select: { slug: true } })
      : kind === "talent"
      ? await db.talent.findMany({ where: { published: true, consent: true }, select: { slug: true } })
      : kind === "services"
        ? await db.service.findMany({ where: { published: true }, select: { slug: true } })
        : await db.work.findMany({ where: { published: true }, select: { slug: true } });
  return rows.length ? rows.map((r) => ({ slug: r.slug })) : [{ slug: "__none__" }];
}
