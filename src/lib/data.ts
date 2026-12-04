import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";

/**
 * Public, cached reads. Each is tagged; admin server actions call
 * updateTag("talent" | "services" | "work") so edits show up instantly.
 */

export const TAGS = { talent: "talent", services: "services", work: "work", videos: "videos" } as const;

export async function getPublishedTalent() {
  "use cache";
  cacheTag(TAGS.talent);
  cacheLife("days");
  return db.talent.findMany({
    where: { published: true, consent: true },
    orderBy: [{ featured: "desc" }, { order: "asc" }, { createdAt: "desc" }],
  });
}

export async function getTalentBySlug(slug: string) {
  "use cache";
  cacheTag(TAGS.talent);
  cacheLife("days");
  return db.talent.findFirst({ where: { slug, published: true, consent: true } });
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

/** generateStaticParams must return ≥1 entry with Cache Components; fall back to a placeholder that 404s. */
export async function slugParams(kind: "talent" | "services" | "work") {
  const rows =
    kind === "talent"
      ? await db.talent.findMany({ where: { published: true, consent: true }, select: { slug: true } })
      : kind === "services"
        ? await db.service.findMany({ where: { published: true }, select: { slug: true } })
        : await db.work.findMany({ where: { published: true }, select: { slug: true } });
  return rows.length ? rows.map((r) => ({ slug: r.slug })) : [{ slug: "__none__" }];
}
