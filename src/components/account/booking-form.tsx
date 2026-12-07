"use client";

import { cloneElement, startTransition, useActionState, useEffect, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { CalendarDays, Check, Loader2, MapPin, MessageSquareText, Phone, Send } from "lucide-react";
import { createBooking } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const cities = ["Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Chennai", "Kolkata", "Pune", "Goa", "Online / remote"];

export function BookingForm({
  talent,
  offerings,
  phone,
  minDate,
}: {
  talent: { id: string; slug: string; name: string };
  offerings: string[];
  phone: string | null;
  minDate: string;
}) {
  const [state, run, pending] = useActionState(createBooking, null);
  const options = offerings.length ? [...offerings, "Something else"] : ["Brand promotion", "Event appearance", "Social media collaboration", "Something else"];
  const [service, setService] = useState("");
  const [details, setDetails] = useState("");
  const ref = useRef<HTMLFormElement>(null);
  const e = state?.errors ?? {};

  useEffect(() => {
    const first = ["service", "eventDate", "city", "phone", "details"].find((k) => state?.errors?.[k]);
    if (first) ref.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state]);

  return (
    <MotionConfig reducedMotion="user">
      <form
        ref={ref}
        noValidate
        aria-busy={pending}
        onSubmit={(ev) => {
          ev.preventDefault();
          const fd = new FormData(ev.currentTarget);
          startTransition(() => run(fd));
        }}
        className="relative space-y-7 overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg-elevated p-6 sm:p-8"
      >
        <input type="hidden" name="talentId" value={talent.id} />
        <input type="hidden" name="talentSlug" value={talent.slug} />
        <input type="hidden" name="service" value={service} />

        {/* 1. What */}
        <fieldset>
          <legend className="flex items-center gap-2 text-sm font-semibold">
            <Step n={1} /> What do you need? <span className="text-accent">*</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="What do you need?">
            {options.map((o) => {
              const on = service === o;
              return (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setService(o)}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm transition-[background,border-color,color] duration-200",
                    on ? "border-accent bg-accent text-accent-fg" : "border-border text-fg-muted hover:border-fg/30 hover:text-fg",
                  )}
                >
                  {on && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} aria-hidden>
                      <Check className="h-4 w-4" />
                    </motion.span>
                  )}
                  {o}
                </button>
              );
            })}
          </div>
          {e.service && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-500">
              {e.service[0]}
            </p>
          )}
        </fieldset>

        {/* 2. When & where */}
        <fieldset>
          <legend className="flex items-center gap-2 text-sm font-semibold">
            <Step n={2} /> When and where?
          </legend>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <Field label="Date" name="eventDate" icon={CalendarDays} error={e.eventDate?.[0]} required>
              <input name="eventDate" type="date" min={minDate} required />
            </Field>
            <Field label="City" name="city" icon={MapPin} error={e.city?.[0]} required>
              <input name="city" list="booking-cities" autoComplete="address-level2" placeholder="e.g. Mumbai" required />
            </Field>
            <datalist id="booking-cities">
              {cities.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
        </fieldset>

        {/* 3. Details */}
        <fieldset>
          <legend className="flex items-center gap-2 text-sm font-semibold">
            <Step n={3} /> A few details
          </legend>
          <div className="mt-3 grid gap-4">
            <Field label="Phone / WhatsApp" name="phone" icon={Phone} error={e.phone?.[0]} optional>
              <input name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={phone ?? ""} placeholder="+91 98765 43210" />
            </Field>
            <Field
              label="About your brand & the brief"
              name="details"
              icon={MessageSquareText}
              error={e.details?.[0]}
              required
              multiline
              aside={<span className={cn("tabular-nums", details.trim().length >= 10 ? "text-emerald-500" : "text-fg-muted")}>{details.trim().length}/10 min</span>}
            >
              <textarea
                name="details"
                rows={4}
                maxLength={3000}
                value={details}
                onChange={(ev) => setDetails(ev.target.value)}
                placeholder="Brand, product, deliverables (e.g. 1 reel + 2 stories), anything we should know."
                required
              />
            </Field>
          </div>
        </fieldset>

        <div className="flex flex-col-reverse items-stretch gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p aria-live="polite" className={cn("text-sm", state && !state.ok ? "font-medium text-red-500" : "text-fg-muted")}>
            {state && !state.ok ? state.message : "No payment now. We confirm availability first."}
          </p>
          <Button type="submit" size="lg" disabled={pending} className="sm:min-w-52">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
            {pending ? "Sending…" : `Book ${talent.name.split(" ")[0]}`}
          </Button>
        </div>

        {pending && (
          <motion.span
            aria-hidden
            className="absolute inset-x-0 top-0 h-0.5 origin-left bg-accent"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 0.85, transition: { duration: 2.5, ease: "easeOut" } }}
          />
        )}
      </form>
    </MotionConfig>
  );
}

function Step({ n }: { n: number }) {
  return (
    <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/15 font-mono text-xs text-accent">
      {n}
    </span>
  );
}

function Field({
  label,
  name,
  icon: Icon,
  error,
  required,
  optional,
  multiline,
  aside,
  children,
}: {
  label: string;
  name: string;
  icon: typeof Phone;
  error?: string;
  required?: boolean;
  optional?: boolean;
  multiline?: boolean;
  aside?: React.ReactNode;
  children: React.ReactElement<React.InputHTMLAttributes<HTMLInputElement>>;
}) {
  const id = `bk-${name}`;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
          {required && <span className="text-accent"> *</span>}
          {optional && <span className="font-normal text-fg-muted"> (optional)</span>}
        </label>
        {aside && <span className="text-xs">{aside}</span>}
      </div>
      <div
        className={cn(
          "group/f relative rounded-2xl border bg-bg transition-[border-color,box-shadow] focus-within:ring-4",
          error ? "border-red-500 focus-within:ring-red-500/15" : "border-border hover:border-fg/30 focus-within:border-accent focus-within:ring-accent/15",
        )}
      >
        <Icon aria-hidden className={cn("pointer-events-none absolute left-4 h-4 w-4 text-fg-muted group-focus-within/f:text-accent", multiline ? "top-4" : "top-1/2 -translate-y-1/2")} />
        <div
          className={cn(
            "[&>input]:h-12 [&>input]:w-full [&>input]:bg-transparent [&>input]:pl-11 [&>input]:pr-4 [&>input]:outline-none [&>input]:placeholder:text-fg-muted/60 [&>input]:[color-scheme:light_dark]",
            "[&>textarea]:min-h-32 [&>textarea]:w-full [&>textarea]:resize-y [&>textarea]:bg-transparent [&>textarea]:py-3.5 [&>textarea]:pl-11 [&>textarea]:pr-4 [&>textarea]:leading-relaxed [&>textarea]:outline-none [&>textarea]:placeholder:text-fg-muted/60",
          )}
        >
          {cloneElementWithA11y(children, id, error)}
        </div>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

const cloneElementWithA11y = (el: React.ReactElement<React.InputHTMLAttributes<HTMLInputElement>>, id: string, error?: string) =>
  cloneElement(el, { id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined });
