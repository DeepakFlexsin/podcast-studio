"use client";

import { startTransition, useActionState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Loader2, Send } from "lucide-react";
import { submitEnquiry } from "@/app/actions/enquiry";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

const budgets = ["Under ₹50,000", "₹50,000 – ₹2 lakh", "₹2 – ₹5 lakh", "₹5 – ₹15 lakh", "₹15 lakh+", "Not sure yet"];

/**
 * One form for every lead: talent bookings, service enquiries and general
 * contact. Saves to the database (visible in /admin/enquiries).
 */
export function EnquiryForm({
  type,
  talentId,
  serviceId,
  subject,
  offerings,
  submitLabel = "Send request",
}: {
  type: "talent" | "service" | "general";
  talentId?: string;
  serviceId?: string;
  /** Shown above the form, e.g. "Booking: Riya Kapoor" */
  subject?: string;
  /** For talent: options for "What do you need?" */
  offerings?: string[];
  submitLabel?: string;
}) {
  const [state, action, pending] = useActionState(submitEnquiry, null);
  const e = state?.errors ?? {};

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {state?.ok ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-5 rounded-[var(--radius-card)] border border-border bg-bg-elevated p-10 text-center"
            role="status"
          >
            <motion.span
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-fg"
            >
              <Check className="h-8 w-8" aria-hidden />
            </motion.span>
            <h3 className="text-2xl font-semibold">Request received</h3>
            <p className="max-w-sm text-fg-muted">{state.message}</p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            // Submit via transition (not `action=`) so React doesn't reset the
            // fields when validation fails; the visitor keeps what they typed.
            onSubmit={(ev) => {
              ev.preventDefault();
              const fd = new FormData(ev.currentTarget);
              startTransition(() => action(fd));
            }}
            exit={{ opacity: 0, y: -10 }}
            className="grid gap-5 rounded-[var(--radius-card)] border border-border bg-bg-elevated p-6 sm:grid-cols-2 sm:p-8"
            noValidate
          >
            {subject && <p className="text-sm font-semibold text-accent sm:col-span-2">{subject}</p>}
            <input type="hidden" name="type" value={type} />
            {talentId && <input type="hidden" name="talentId" value={talentId} />}
            {serviceId && <input type="hidden" name="serviceId" value={serviceId} />}
            {/* Honeypot: hidden from people, irresistible to bots. */}
            <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
              <label>
                Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <Field label="Your name" name="name" error={e.name} required>
              <Input name="name" autoComplete="name" invalid={!!e.name} required />
            </Field>
            <Field label="Work email" name="email" error={e.email} required>
              <Input name="email" type="email" autoComplete="email" invalid={!!e.email} required />
            </Field>
            <Field label="Phone / WhatsApp" name="phone" error={e.phone}>
              <Input name="phone" type="tel" autoComplete="tel" placeholder="+91" invalid={!!e.phone} />
            </Field>
            <Field label="Company / brand" name="company" error={e.company}>
              <Input name="company" autoComplete="organization" />
            </Field>
            <Field label="Budget" name="budget">
              <Select name="budget" defaultValue="">
                <option value="" disabled>
                  Select a range
                </option>
                {budgets.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </Select>
            </Field>
            {type === "talent" ? (
              <Field label="Preferred date" name="eventDate">
                <Input name="eventDate" type="date" />
              </Field>
            ) : (
              <Field label="Timeline" name="eventDate">
                <Select name="eventDate" defaultValue="">
                  <option value="" disabled>
                    When do you want to start?
                  </option>
                  <option>ASAP</option>
                  <option>Within a month</option>
                  <option>1–3 months</option>
                  <option>Just exploring</option>
                </Select>
              </Field>
            )}
            <Field
              label={type === "talent" ? "What do you need?" : "Tell us about your project"}
              name="message"
              error={e.message}
              required
              className="sm:col-span-2"
            >
              <Textarea
                name="message"
                invalid={!!e.message}
                required
                placeholder={
                  type === "talent"
                    ? `e.g. ${offerings?.[0] ?? "Brand promotion"} for our product launch in March: 1 reel + 2 stories.`
                    : "Goals, features, links to anything similar you like…"
                }
              />
            </Field>

            <div className="flex flex-col-reverse items-start justify-between gap-4 sm:col-span-2 sm:flex-row sm:items-center">
              <p aria-live="polite" className={state && !state.ok ? "text-sm font-medium text-red-500" : "text-xs text-fg-muted"}>
                {state && !state.ok ? state.message : "We reply within 24 hours. No spam, ever."}
              </p>
              <Button type="submit" size="lg" disabled={pending}>
                {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
                {pending ? "Sending…" : submitLabel}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
