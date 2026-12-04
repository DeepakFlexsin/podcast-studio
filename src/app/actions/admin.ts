"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { TAGS } from "@/lib/data";
import { SETTINGS_TAG } from "@/lib/settings";
import { slugify } from "@/lib/list";
import {
  enquiryStatuses,
  fieldErrors,
  serviceSchema,
  talentSchema,
  videoSchema,
  workSchema,
  type FormState,
  settingsSchema,
} from "@/lib/validation";

type Model = "talent" | "service" | "work" | "video";

const config = {
  talent: { schema: talentSchema, tag: TAGS.talent, list: "/admin/talent", nameField: "name" },
  service: { schema: serviceSchema, tag: TAGS.services, list: "/admin/services", nameField: "title" },
  work: { schema: workSchema, tag: TAGS.work, list: "/admin/work", nameField: "title" },
  video: { schema: videoSchema, tag: TAGS.videos, list: "/admin/videos", nameField: "title" },
} as const;

/** Find a free slug: "riya-kapoor", "riya-kapoor-2", ... */
async function uniqueSlug(model: Model, base: string, excludeId?: string) {
  const root = base || "item";
  for (let i = 1; i < 100; i++) {
    const candidate = i === 1 ? root : `${root}-${i}`;
    const where = { slug: candidate, ...(excludeId ? { NOT: { id: excludeId } } : {}) };
    const exists =
      model === "talent"
        ? await db.talent.findFirst({ where, select: { id: true } })
        : model === "service"
          ? await db.service.findFirst({ where, select: { id: true } })
          : model === "work"
            ? await db.work.findFirst({ where, select: { id: true } })
            : await db.video.findFirst({ where, select: { id: true } });
    if (!exists) return candidate;
  }
  return `${root}-${Date.now().toString(36)}`;
}

/** Shared create/update handler for talent, services and work. */
export async function saveItem(model: Model, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const { schema, tag, list, nameField } = config[model];
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const id = raw.id || undefined;

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) };
  }

  const data = parsed.data as Record<string, unknown> & { slug?: string };
  data.slug = await uniqueSlug(model, slugify(data.slug || String(data[nameField])), id);

  try {
    if (model === "talent") {
      const d = data as Parameters<typeof db.talent.create>[0]["data"];
      if (id) await db.talent.update({ where: { id }, data: d });
      else await db.talent.create({ data: d });
    } else if (model === "service") {
      const d = data as Parameters<typeof db.service.create>[0]["data"];
      if (id) await db.service.update({ where: { id }, data: d });
      else await db.service.create({ data: d });
    } else if (model === "work") {
      const d = data as Parameters<typeof db.work.create>[0]["data"];
      if (id) await db.work.update({ where: { id }, data: d });
      else await db.work.create({ data: d });
    } else {
      const d = data as Parameters<typeof db.video.create>[0]["data"];
      if (id) await db.video.update({ where: { id }, data: d });
      else await db.video.create({ data: d });
    }
  } catch (e) {
    console.error(e);
    return { ok: false, message: "Couldn't save. Please try again." };
  }

  updateTag(tag);
  if (!id) redirect(`${list}?saved=1`);
  return { ok: true, message: "Saved. Changes are live on the website." };
}

export async function deleteItem(model: Model, id: string) {
  await requireAdmin();
  if (model === "talent") await db.talent.delete({ where: { id } });
  else if (model === "service") await db.service.delete({ where: { id } });
  else if (model === "work") await db.work.delete({ where: { id } });
  else await db.video.delete({ where: { id } });
  updateTag(config[model].tag);
  redirect(config[model].list);
}

/** Quick publish/unpublish or feature toggle from list pages. */
export async function toggleFlag(model: Model, id: string, flag: "published" | "featured", value: boolean) {
  await requireAdmin();
  if (model === "talent") {
    if (flag === "published" && value) {
      const t = await db.talent.findUnique({ where: { id }, select: { consent: true } });
      if (!t?.consent) return { ok: false, message: "Tick consent on the profile before publishing." };
    }
    await db.talent.update({ where: { id }, data: { [flag]: value } });
  } else if (model === "service") {
    await db.service.update({ where: { id }, data: { [flag]: value } });
  } else if (model === "work") {
    await db.work.update({ where: { id }, data: { [flag]: value } });
  } else {
    await db.video.update({ where: { id }, data: { [flag]: value } });
  }
  updateTag(config[model].tag);
  return { ok: true };
}

export async function updateEnquiry(id: string, formData: FormData) {
  await requireAdmin();
  const status = String(formData.get("status") ?? "");
  const adminNote = String(formData.get("adminNote") ?? "").slice(0, 4000);
  if (!(enquiryStatuses as readonly string[]).includes(status)) return;
  await db.enquiry.update({ where: { id }, data: { status, adminNote: adminNote || null } });
  updateTag("enquiries");
}

export async function deleteEnquiry(id: string) {
  await requireAdmin();
  await db.enquiry.delete({ where: { id } });
  redirect("/admin/enquiries");
}

export async function saveSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = settingsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) };
  }
  try {
    await db.setting.upsert({ where: { id: 1 }, update: parsed.data, create: { id: 1, ...parsed.data } });
  } catch (e) {
    console.error(e);
    return { ok: false, message: "Couldn't save. Please try again." };
  }
  updateTag(SETTINGS_TAG);
  return { ok: true, message: "Saved. The website now shows these details." };
}
