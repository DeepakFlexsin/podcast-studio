"use client";

import { cloneElement, startTransition, useActionState, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { CalendarDays, Check, Clock, Clock4, Loader2, MapPin, MessageSquareText, Phone, Send } from "lucide-react";
import { createBooking } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { END_SLOTS, START_SLOTS, SLOT_MINUTES, fmtTime, fmtTimeRange, nowMinutesIST, overlaps, toMinutes, toRange } from "@/lib/booking-slots";

/** Always offered, on top of whatever the creator lists. */
const coreTypes = ["Podcast", "Host / Anchor"];
const defaultTypes = ["Brand promotion", "Event appearance", "Social media collaboration"];

const cities = ["Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Chennai", "Kolkata", "Pune", "Goa", "Online / remote"];

export function BookingForm({
  talent,
  offerings,
  phone,
  minDate,
  busy,
}: {
  talent: { id: string; slug: string; name: string };
  offerings: string[];
  phone: string | null;
  minDate: string;
  busy: { date: string; start: string | null; end: string | null }[];
}) {
  const [state, run, pending] = useActionState(createBooking, null);
  const options = [...new Set([...coreTypes, ...(offerings.length ? offerings : defaultTypes), "Something else"])];
  const [service, setService] = useState("");
  const [details, setDetails] = useState("");
  const [date, setDate] = useState("");
  const [startPick, setStart] = useState("");
  const [endPick, setEnd] = useState("");

  // Confirmed bookings on the chosen day; those times (and past times today) can't be picked.
  const taken = useMemo(() => busy.filter((b) => b.date === date).map((b) => toRange(b.start, b.end)), [busy, date]);
  const isPastDate = !!date && date < minDate;
  const cutoff = date === minDate ? nowMinutesIST() : -1;
  const startBlocked = (t: string) => {
    const m = toMinutes(t);
    return isPastDate || m <= cutoff || taken.some((r) => overlaps(r, { start: m, end: m + SLOT_MINUTES }));
  };
  // Drop a picked time that became unavailable after the date / start changed.
  const start = startPick && date && !startBlocked(startPick) ? startPick : "";
  const endBlocked = (t: string) => {
    if (!start) return true;
    const range = { start: toMinutes(start), end: toMinutes(t) };
    return range.end <= range.start || taken.some((r) => overlaps(r, range));
  };
  const end = endPick && !endBlocked(endPick) ? endPick : "";
  const freeStarts = date ? START_SLOTS.filter((t) => !startBlocked(t)) : [];
  const dayFull = !!date && !isPastDate && freeStarts.length === 0;
  const bookedToday = busy.filter((b) => b.date === date);

  const ref = useRef<HTMLFormElement>(null);
  const e = state?.errors ?? {};

  useEffect(() => {
    const first = ["service", "eventDate", "startTime", "endTime", "city", "phone", "details"].find((k) => state?.errors?.[k]);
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
        className="relative min-w-0 space-y-7 overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg-elevated p-4 sm:p-8"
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
        <fieldset className="min-w-0">
          <legend className="flex items-center gap-2 text-sm font-semibold">
            <Step n={2} /> When and where?
          </legend>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <Field label="Date" name="eventDate" icon={CalendarDays} error={e.eventDate?.[0]} required>
              <input
                name="eventDate"
                type="date"
                min={minDate}
                value={date}
                onChange={(ev) => setDate(ev.target.value && ev.target.value < minDate ? minDate : ev.target.value)}
                required
              />
            </Field>
            <Field label="City" name="city" icon={MapPin} error={e.city?.[0]} required>
              <input name="city" list="booking-cities" autoComplete="address-level2" placeholder="e.g. Mumbai" required />
            </Field>
            <Field label="From" name="startTime" icon={Clock} error={e.startTime?.[0]} required>
              <select name="startTime" value={start} onChange={(ev) => setStart(ev.target.value)} disabled={!date || dayFull} required>
                <option value="">{date ? (dayFull ? "No free slots" : "Start time") : "Pick a date first"}</option>
                {START_SLOTS.map((t) => (
                  <option key={t} value={t} disabled={startBlocked(t)}>
                    {fmtTime(t)}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label="To"
              name="endTime"
              icon={Clock4}
              error={e.endTime?.[0]}
              required
              aside={start && end ? <span className="text-fg-muted">{fmtHours(toMinutes(end) - toMinutes(start))}</span> : undefined}
            >
              <select name="endTime" value={end} onChange={(ev) => setEnd(ev.target.value)} disabled={!start} required>
                <option value="">{start ? "End time" : "Pick a start time"}</option>
                {END_SLOTS.map((t) => (
                  <option key={t} value={t} disabled={endBlocked(t)}>
                    {fmtTime(t)}
                  </option>
                ))}
              </select>
            </Field>
            {date && (bookedToday.length > 0 || dayFull) && (
              <div role="status" className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 sm:col-span-2 dark:text-amber-300">
                {dayFull ? (
                  <>{talent.name.split(" ")[0]} has no free slots on this date. Please pick another day.</>
                ) : (
                  <>
                    Already booked on this date:{" "}
                    <span className="font-medium">
                      {bookedToday.map((b) => fmtTimeRange(b.start, b.end) ?? "All day").join(", ")}
                    </span>
                    . Those times are greyed out.
                  </>
                )}
              </div>
            )}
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

function fmtHours(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return [h && `${h} hr${h > 1 ? "s" : ""}`, m && `${m} min`].filter(Boolean).join(" ");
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
  children: React.ReactElement<React.InputHTMLAttributes<HTMLElement>>;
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
            "[&>select]:h-12 [&>select]:w-full [&>select]:min-w-0 [&>select]:appearance-auto [&>select]:bg-transparent [&>select]:pl-11 [&>select]:pr-4 [&>select]:outline-none [&>select]:disabled:cursor-not-allowed [&>select]:disabled:text-fg-muted [&>select]:[color-scheme:light_dark] [&>input]:min-w-0",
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

const cloneElementWithA11y = (el: React.ReactElement<React.InputHTMLAttributes<HTMLElement>>, id: string, error?: string) =>
  cloneElement(el, { id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined });
