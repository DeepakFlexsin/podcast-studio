"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, CircleAlert, Loader2, MailCheck, Send, X } from "lucide-react";
import { saveSettings, sendTestEmailAction } from "@/app/actions/admin";
import type { SiteSettings } from "@/lib/site-settings";
import { cn } from "@/lib/utils";
import { AdminForm, Section, TextAreaField, TextField } from "./admin-form";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const split = (v: string) => Array.from(new Set(v.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean)));

export function SettingsForm({
  settings: s,
  notifyEmails,
  mail,
}: {
  settings: SiteSettings;
  notifyEmails: string;
  mail: { configured: boolean; sender: string };
}) {
  return (
    <AdminForm action={saveSettings}>
      <Section
        title="Enquiry emails"
        description="Every new booking or contact form is emailed to these people. Hit Reply in the email to answer the customer directly."
      >
        <NotifyEmails defaultValue={notifyEmails} mail={mail} />
      </Section>

      <Section title="Brand">
        <TextField name="name" label="Business name" defaultValue={s.name} required />
        <TextField name="city" label="City" defaultValue={s.city} placeholder="Mumbai" hint="Shown as “Made in …” and in the home hero." />
        <TextAreaField
          name="tagline"
          label="Short description"
          defaultValue={s.tagline}
          rows={2}
          className="sm:col-span-2"
          hint="Footer blurb and Google description. Empty = default text."
        />
      </Section>

      <Section title="Contact" description="Empty fields are hidden on the website. The WhatsApp button only appears once a number is set.">
        <TextField name="phone" label="Phone" defaultValue={s.phone} type="tel" placeholder="+91 98765 43210" />
        <TextField name="whatsapp" label="WhatsApp number" defaultValue={s.whatsapp} inputMode="numeric" placeholder="919876543210" hint="Country code + number, digits only." />
        <TextField name="email" label="Email" defaultValue={s.email} type="email" placeholder="hello@bondiva.com" />
        <TextAreaField name="address" label="Office address" defaultValue={s.address} rows={2} />
      </Section>

      <Section title="Social links" description="Full profile links. Only the ones you fill in show in the footer.">
        <TextField name="instagram" label="Instagram" defaultValue={s.instagram} type="url" placeholder="https://instagram.com/bondiva" />
        <TextField name="youtube" label="YouTube" defaultValue={s.youtube} type="url" placeholder="https://youtube.com/@bondiva" />
        <TextField name="linkedin" label="LinkedIn" defaultValue={s.linkedin} type="url" />
        <TextField name="x" label="X (Twitter)" defaultValue={s.x} type="url" />
        <TextField name="facebook" label="Facebook" defaultValue={s.facebook} type="url" />
      </Section>
    </AdminForm>
  );
}

/** Recipients as removable chips + raw textarea (submitted), with a live test button. */
function NotifyEmails({ defaultValue, mail }: { defaultValue: string; mail: { configured: boolean; sender: string } }) {
  const [value, setValue] = useState(defaultValue);
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const list = split(value);

  const add = (raw: string) => {
    const next = split(`${value}\n${raw}`);
    setValue(next.join("\n"));
    setDraft("");
  };
  const remove = (e: string) => setValue(list.filter((x) => x !== e).join("\n"));

  return (
    <div className="flex flex-col gap-4 sm:col-span-2">
      <div
        className={cn(
          "flex items-start gap-3 rounded-2xl border p-4 text-sm",
          mail.configured ? "border-emerald-500/30 bg-emerald-500/5" : "border-amber-500/30 bg-amber-500/5",
        )}
      >
        {mail.configured ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden />
        ) : (
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" aria-hidden />
        )}
        {mail.configured ? (
          <p>
            Sending from <strong>{mail.sender}</strong> over Gmail SMTP.
          </p>
        ) : (
          <div className="space-y-1">
            <p className="font-medium">Email sending isn&apos;t switched on yet.</p>
            <p className="text-fg-muted">
              In your hosting (Vercel → Settings → Environment Variables) add <code>SMTP_USER</code> = your Gmail address and{" "}
              <code>SMTP_PASS</code> = a Gmail <strong>App Password</strong> (Google Account → Security → 2-Step Verification → App
              passwords), then redeploy. Enquiries are still saved here in the meantime.
            </p>
          </div>
        )}
      </div>

      <input type="hidden" name="notifyEmails" value={list.join("\n")} />
      <div>
        <label htmlFor="notify-add" className="text-sm font-medium">
          Send enquiries to
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-bg p-2 focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15">
          {list.map((e) => {
            const valid = EMAIL_RE.test(e);
            return (
              <span
                key={e}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full pl-3 pr-1 text-sm",
                  valid ? "bg-fg/[0.07]" : "bg-red-500/15 text-red-500",
                )}
              >
                {e}
                <button
                  type="button"
                  onClick={() => remove(e)}
                  aria-label={`Remove ${e}`}
                  className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-fg/10"
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                </button>
              </span>
            );
          })}
          <input
            id="notify-add"
            type="email"
            inputMode="email"
            autoComplete="off"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (["Enter", ",", " ", "Tab"].includes(e.key) && draft.trim()) {
                if (e.key !== "Tab") e.preventDefault();
                add(draft);
              } else if (e.key === "Backspace" && !draft && list.length) {
                remove(list[list.length - 1]);
              }
            }}
            onBlur={() => draft.trim() && add(draft)}
            onPaste={(e) => {
              const text = e.clipboardData.getData("text");
              if (/[\s,;]/.test(text)) {
                e.preventDefault();
                add(text);
              }
            }}
            placeholder={list.length ? "Add another…" : "owner@company.com"}
            className="h-9 min-w-[12rem] flex-1 bg-transparent px-2 text-sm focus:outline-none"
          />
        </div>
        <p className="mt-2 text-xs text-fg-muted">Press Enter or comma after each address. Up to 20. Remember to click Save.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={pending || !list.length}
          onClick={() => {
            setResult(null);
            start(async () => setResult(await sendTestEmailAction(list.join(","))));
          }}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm font-semibold hover:border-fg/40 disabled:opacity-50"
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
          Send test email
        </button>
        <p role="status" aria-live="polite" className={cn("text-sm", result?.ok ? "text-emerald-500" : "text-red-500")}>
          {result && (
            <span className="inline-flex items-start gap-1.5">
              {result.ok && <MailCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
              {result.message}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
