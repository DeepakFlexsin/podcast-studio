"use server";

import { headers } from "next/headers";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { enquirySchema, fieldErrors, type FormState } from "@/lib/validation";

/** Public booking / enquiry form handler (talent, service or general). */
export async function submitEnquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = enquirySchema.safeParse(raw);
  if (!parsed.success) {
    // A filled honeypot means a bot: pretend success, store nothing.
    if (raw.website) return { ok: true, message: "Thanks! We'll be in touch shortly." };
    return { ok: false, message: "Please fix the highlighted fields.", errors: fieldErrors(parsed.error) };
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
  if (!rateLimit(`enquiry:${ip}`, 5, 10 * 60 * 1000)) {
    return { ok: false, message: "Too many requests. Please try again in a few minutes or message us on WhatsApp." };
  }

  const { website: _hp, talentId, serviceId, ...data } = parsed.data;
  void _hp;

  // Only link to records that really exist (ids come from hidden inputs).
  const [talent, service] = await Promise.all([
    talentId ? db.talent.findUnique({ where: { id: talentId }, select: { id: true } }) : null,
    serviceId ? db.service.findUnique({ where: { id: serviceId }, select: { id: true } }) : null,
  ]);

  await db.enquiry.create({
    data: { ...data, talentId: talent?.id ?? null, serviceId: service?.id ?? null },
  });

  // TODO (Phase 6): email notification via Resend when RESEND_API_KEY is set.
  return { ok: true, message: "Thanks! Your request is in. We'll get back to you within 24 hours." };
}
