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
  let row: Awaited<ReturnType<typeof db.setting.findUnique>> = null;
  try {
    row = await db.setting.findUnique({ where: { id: 1 } });
  } catch {
    return DEFAULT_SETTINGS;
  }
  if (!row) return DEFAULT_SETTINGS;
  const scalarKeys = Object.keys(DEFAULT_SETTINGS).filter((k) => k !== "pageHeadings") as (keyof Omit<SiteSettings, "pageHeadings">)[];
  const pick = Object.fromEntries(scalarKeys.map((k) => [k, row[k as keyof typeof row]])) as Omit<SiteSettings, "pageHeadings">;
  let pageHeadings = DEFAULT_SETTINGS.pageHeadings;
  try { pageHeadings = JSON.parse((row as unknown as Record<string, string>).pageHeadings || "{}"); } catch { /* keep default */ }
  return { ...pick, name: pick.name.trim() || DEFAULT_SETTINGS.name, pageHeadings };
}

/** Admin-entered recipients for new-enquiry emails. Server-only: never part of SiteSettings. */
export async function getNotifyEmails(): Promise<string> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("days");
  const row = await db.setting.findUnique({ where: { id: 1 }, select: { notifyEmails: true } });
  return row?.notifyEmails ?? "";
}
