"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Building2, Check, CheckCircle2, Clock, Loader2, Lock, Mail, MessageSquareText, Phone, RotateCcw, Send, User } from "lucide-react";
import { submitEnquiry } from "@/app/actions/enquiry";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_MESSAGE = 10;
type Errors = Record<string, string | undefined>;

/** Same rules as the server (lib/validation), run on blur for instant feedback. */
function check(name: string, value: string): string | undefined {
  const v = value.trim();
  switch (name) {
    case "name":
      return v.length < 2 ? "Please tell us your name" : undefined;
    case "email":
      if (!v) return "Enter your email";
      return EMAIL_RE.test(v) ? undefined : "Enter a valid email address, e.g. name@company.com";
    case "phone":
      return v && !/^[+\d][\d\s-]{6,}$/.test(v) ? "Enter a valid phone number" : undefined;
    case "message":
      return v.length < MIN_MESSAGE ? `A few more details please (${MIN_MESSAGE}+ characters)` : undefined;
  }
}

/**
 * One form for every lead: talent bookings, service enquiries and general
 * contact. Saves to the database (visible in /admin/enquiries) and emails the
 * team list set in /admin/settings.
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
  /** For talent: quick-pick options for "What do you need?" */
  offerings?: string[];
  submitLabel?: string;
}) {
  const [state, action, pending] = useActionState(submitEnquiry, null);
  const [local, setLocal] = useState<Errors>({});
  const [picked, setPicked] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [emailOk, setEmailOk] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Server errors win until the visitor edits that field again.
  const server: Errors = Object.fromEntries(Object.entries(state?.errors ?? {}).map(([k, v]) => [k, v?.[0]]));
  const errors: Errors = { ...server, ...local };
  const showSuccess = !!state?.ok && !dismissed;

  // After a failed submit, move focus to the first invalid field.
  useEffect(() => {
    if (state && !state.ok && state.errors) {
      const first = ["name", "email", "phone", "message"].find((k) => state.errors?.[k]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  }, [state]);

  const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.currentTarget;
    setLocal((l) => ({ ...l, [name]: check(name, value) }));
  };
  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.currentTarget;
    if (name === "email") setEmailOk(EMAIL_RE.test(value.trim()));
    // Clear an error as soon as the field becomes valid (don't nag while typing).
    if (errors[name] && !check(name, value)) setLocal((l) => ({ ...l, [name]: undefined }));
    if (errors[name] && server[name]) setLocal((l) => ({ ...l, [name]: check(name, value) }));
  };

  const submit = (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const next: Errors = {};
    for (const k of ["name", "email", "phone", "message"]) next[k] = check(k, String(fd.get(k) ?? ""));
    setLocal(next);
    const first = Object.keys(next).find((k) => next[k]);
    if (first) {
      ev.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (picked.length) fd.set("message", `Interested in: ${picked.join(", ")}\n\n${fd.get("message")}`);
    setDismissed(false);
    startTransition(() => action(fd));
  };

  const reset = () => {
    setDismissed(true);
    setFormKey((k) => k + 1);
    setLocal({});
    setPicked([]);
    setMessage("");
    setEmailOk(false);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative">
        <AnimatePresence mode="wait" initial={false}>
          {showSuccess ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className="relative flex flex-col items-center gap-5 overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg-elevated p-10 text-center"
              role="status"
            >
              <div aria-hidden className="absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-accent/25 blur-3xl" />
              <motion.span
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.1 }}
                className="relative flex h-16 w-16 items-center justify-center rounded-full bg-accent text-accent-fg shadow-[0_10px_40px_-10px_var(--accent)]"
              >
                <Check className="h-8 w-8" aria-hidden />
              </motion.span>
              <h3 className="relative text-2xl font-semibold">Request received</h3>
              <p className="relative max-w-sm text-fg-muted">{state?.message}</p>
              <button
                type="button"
                onClick={reset}
                className="relative inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm font-medium hover:border-fg/40"
              >
                <RotateCcw className="h-4 w-4" aria-hidden /> Send another request
              </button>
            </motion.div>
          ) : (
            <motion.form
              key={`form-${formKey}`}
              ref={formRef}
              // Submit via transition (not `action=`) so React doesn't reset the
              // fields when validation fails; the visitor keeps what they typed.
              onSubmit={submit}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.15 } }}
              aria-busy={pending}
              className="relative overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg-elevated"
              noValidate
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4 sm:px-8">
                <p className="text-sm font-semibold text-accent">{subject ?? "Tell us about your project"}</p>
                <p className="inline-flex items-center gap-1.5 text-xs text-fg-muted">
                  <Clock className="h-3.5 w-3.5" aria-hidden /> Reply within 24 hours
                </p>
              </div>

              <div className="grid gap-5 p-6 sm:grid-cols-2 sm:p-8">
                <input type="hidden" name="type" value={type} />
                {talentId && <input type="hidden" name="talentId" value={talentId} />}
                {serviceId && <input type="hidden" name="serviceId" value={serviceId} />}
                {/* Honeypot: hidden from people, irresistible to bots. */}
                <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
                  <label>
                    Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>

                <IconField label="Your name" name="name" icon={User} error={errors.name} required>
                  <input name="name" autoComplete="name" enterKeyHint="next" onBlur={onBlur} onChange={onChange} {...aria("name", errors.name)} />
                </IconField>

                <IconField
                  label="Email"
                  name="email"
                  icon={Mail}
                  error={errors.email}
                  required
                  valid={emailOk && !errors.email}
                  hint="We'll reply to this address."
                >
                  <input
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="next"
                    placeholder="name@company.com"
                    onBlur={onBlur}
                    onChange={onChange}
                    {...aria("email", errors.email, true)}
                  />
                </IconField>

                <IconField label="Phone / WhatsApp" name="phone" icon={Phone} error={errors.phone} optional>
                  <input
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    enterKeyHint="next"
                    placeholder="+91 98765 43210"
                    onBlur={onBlur}
                    onChange={onChange}
                    {...aria("phone", errors.phone)}
                  />
                </IconField>

                <IconField label="Company / brand" name="company" icon={Building2} optional>
                  <input name="company" autoComplete="organization" enterKeyHint="next" id="company" />
                </IconField>

                {offerings && offerings.length > 0 && (
                  <fieldset className="sm:col-span-2">
                    <legend className="text-sm font-medium">
                      What are you looking for? <span className="font-normal text-fg-muted">(pick any)</span>
                    </legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {offerings.map((o) => {
                        const on = picked.includes(o);
                        return (
                          <button
                            key={o}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setPicked((p) => (on ? p.filter((x) => x !== o) : [...p, o]))}
                            className={cn(
                              "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm transition-[background,border-color,color] duration-200",
                              on ? "border-accent bg-accent/10 text-fg" : "border-border text-fg-muted hover:border-fg/30 hover:text-fg",
                            )}
                          >
                            <motion.span
                              initial={false}
                              animate={{ width: on ? 16 : 0, opacity: on ? 1 : 0 }}
                              className="inline-flex overflow-hidden text-accent"
                              aria-hidden
                            >
                              <Check className="h-4 w-4 shrink-0" />
                            </motion.span>
                            {o}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                )}

                <IconField
                  label={type === "talent" ? "Tell us about the campaign" : "Tell us about your project"}
                  name="message"
                  icon={MessageSquareText}
                  error={errors.message}
                  required
                  className="sm:col-span-2"
                  multiline
                  aside={
                    <span className={cn("tabular-nums", message.trim().length >= MIN_MESSAGE ? "text-emerald-500" : "text-fg-muted")}>
                      {message.trim().length < MIN_MESSAGE ? `${message.trim().length}/${MIN_MESSAGE} min` : `${message.length}/4000`}
                    </span>
                  }
                >
                  <textarea
                    name="message"
                    rows={5}
                    maxLength={4000}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      onChange(e);
                    }}
                    onBlur={onBlur}
                    placeholder={
                      type === "talent"
                        ? "e.g. Product launch in March: 1 reel + 2 stories, shoot in Mumbai."
                        : "Goals, features, links to anything similar you like…"
                    }
                    {...aria("message", errors.message)}
                  />
                </IconField>

                <div className="flex flex-col-reverse items-stretch justify-between gap-4 sm:col-span-2 sm:flex-row sm:items-center">
                  <p aria-live="polite" className={cn("text-sm", state && !state.ok ? "font-medium text-red-500" : "text-fg-muted")}>
                    {state && !state.ok ? (
                      state.message
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs">
                        <Lock className="h-3.5 w-3.5" aria-hidden /> Your details stay private. No spam, ever.
                      </span>
                    )}
                  </p>
                  <Button type="submit" size="lg" disabled={pending} className="sm:min-w-48">
                    {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />}
                    {pending ? "Sending…" : submitLabel}
                  </Button>
                </div>
              </div>

              {/* Thin progress sweep while sending. */}
              <AnimatePresence>
                {pending && (
                  <motion.span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-0.5 origin-left bg-accent"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 0.85, transition: { duration: 2.5, ease: "easeOut" } }}
                    exit={{ scaleX: 1, opacity: 0, transition: { duration: 0.3 } }}
                  />
                )}
              </AnimatePresence>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

const aria = (name: string, error?: string, hasHint = false) => ({
  id: name,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${name}-error` : hasHint ? `${name}-hint` : undefined,
});

/** Labelled field with a leading icon, inline error, optional valid tick and hint. */
function IconField({
  label,
  name,
  icon: Icon,
  error,
  required,
  optional,
  valid,
  hint,
  aside,
  multiline,
  className,
  children,
}: {
  label: string;
  name: string;
  icon: typeof User;
  error?: string;
  required?: boolean;
  optional?: boolean;
  valid?: boolean;
  hint?: string;
  aside?: ReactNode;
  multiline?: boolean;
  className?: string;
  children: React.ReactElement;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={name} className="text-sm font-medium">
          {label}
          {required && <span className="text-accent"> *</span>}
          {optional && <span className="font-normal text-fg-muted"> (optional)</span>}
        </label>
        {aside && <span className="text-xs">{aside}</span>}
      </div>
      <div
        className={cn(
          "group/field relative rounded-2xl border bg-bg transition-[border-color,box-shadow] duration-200 focus-within:ring-4",
          error
            ? "border-red-500 focus-within:ring-red-500/15"
            : valid
              ? "border-emerald-500/60 focus-within:border-emerald-500 focus-within:ring-emerald-500/15"
              : "border-border hover:border-fg/30 focus-within:border-accent focus-within:ring-accent/15",
        )}
      >
        <Icon
          aria-hidden
          className={cn(
            "pointer-events-none absolute left-4 h-4 w-4 text-fg-muted transition-colors group-focus-within/field:text-accent",
            multiline ? "top-4" : "top-1/2 -translate-y-1/2",
          )}
        />
        <div
          className={cn(
            "[&>input]:h-12 [&>input]:w-full [&>input]:bg-transparent [&>input]:pl-11 [&>input]:pr-11 [&>input]:text-[0.95rem] [&>input]:outline-none [&>input]:placeholder:text-fg-muted/60",
            "[&>textarea]:min-h-36 [&>textarea]:w-full [&>textarea]:resize-y [&>textarea]:bg-transparent [&>textarea]:py-3.5 [&>textarea]:pl-11 [&>textarea]:pr-4 [&>textarea]:leading-relaxed [&>textarea]:outline-none [&>textarea]:placeholder:text-fg-muted/60",
          )}
        >
          {children}
        </div>
        <AnimatePresence>
          {valid && !multiline && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0, transition: { duration: 0.12 } }}
              transition={{ type: "spring", stiffness: 500, damping: 25 }}
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-emerald-500"
            >
              <CheckCircle2 className="h-4 w-4" aria-label="Looks good" />
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence initial={false} mode="wait">
        {error ? (
          <motion.p
            key="error"
            id={`${name}-error`}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            className="text-xs font-medium text-red-500"
          >
            {error}
          </motion.p>
        ) : hint ? (
          <p key="hint" id={`${name}-hint`} className="text-xs text-fg-muted">
            {hint}
          </p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
