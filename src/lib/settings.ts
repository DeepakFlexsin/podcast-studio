import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { DEFAULT_SETTINGS, type SiteSettings } from "./site-settings";

export const SETTINGS_TAG = "settings";

/** Cached business details; admin saves call updateTag("settings"). */
export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("days");
  const row = await db.setting.findUnique({ where: { id: 1 } });
  if (!row) return DEFAULT_SETTINGS;
  const pick = Object.fromEntries(Object.keys(DEFAULT_SETTINGS).map((k) => [k, row[k as keyof typeof row]])) as SiteSettings;
  return { ...pick, name: pick.name.trim() || DEFAULT_SETTINGS.name };
}

/** Admin-entered recipients for new-enquiry emails. Server-only: never part of SiteSettings. */
export async function getNotifyEmails(): Promise<string> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("days");
  const row = await db.setting.findUnique({ where: { id: 1 }, select: { notifyEmails: true } });
  return row?.notifyEmails ?? "";
}
