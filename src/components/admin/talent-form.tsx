"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, ChevronDown, Loader2 } from "lucide-react";
import { saveItem } from "@/app/actions/admin";
import { talentCategories } from "@/config/categories";
import type { Talent } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";
import { AdminForm, ColorField, Section, TextAreaField, TextField, useFieldError, useFormErrors } from "./admin-form";
import { ImageField } from "./image-field";

const num = (n: number | null | undefined) => (n ? String(n) : "");

/** Fields that live in the collapsed "More details" panel (it opens when one of them has an error). */
const DETAIL_FIELDS = ["bio", "location", "languages", "facebook", "facebookFollowers", "x", "xFollowers", "website", "slug", "accent"];

/**
 * Add / edit a talent profile. Only photo, name and category are needed;
 * everything else is optional. Fields not on this form are left untouched on save.
 */
export function TalentForm({ talent, footer }: { talent?: Talent; footer?: React.ReactNode }) {
  const t = talent;

  return (
    <AdminForm action={saveItem.bind(null, "talent")} footer={footer}>
      {t && <input type="hidden" name="id" value={t.id} />}

      <Section title="Basics" description="All you need to list someone. Everything else is optional.">
        <div className="sm:row-span-3">
          <ImageField name="imageUrl" label="Photo" defaultValue={t?.imageUrl} aspect="aspect-[3/4] max-w-56" />
        </div>
        <TextField name="name" label="Full name" defaultValue={t?.name} required autoFocus={!t} placeholder="e.g. Riya Kapoor" />
        <CategoryField defaultValue={t?.category} />
        <TextField
          name="headline"
          label="One-liner"
          defaultValue={t?.headline}
          maxLength={160}
          placeholder="Optional, e.g. Mumbai's favourite food creator"
          hint="Shown on the talent card. Empty = the category."
        />
      </Section>

      <SocialSection t={t} />

      <PublishSection t={t} />

      <MoreDetails t={t} />
    </AdminForm>
  );
}

function CategoryField({ defaultValue }: { defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue ?? "");
  const error = useFieldError("category");
  return (
    <div>
      <label htmlFor="category" className="mb-2 block text-sm font-medium">
        Category <span className="text-accent">*</span>
      </label>
      <div className="flex flex-wrap gap-2">
        {talentCategories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={value === c}
            onClick={() => setValue(c)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm transition-all duration-200 active:scale-95",
              value === c ? "border-accent bg-accent text-white" : "border-border hover:border-fg/40",
            )}
          >
            {c}
          </button>
        ))}
      </div>
      <input
        id="category"
        name="category"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="…or type your own"
        maxLength={60}
        aria-invalid={!!error}
        className={cn(
          "mt-3 h-11 w-full rounded-2xl border bg-bg px-4 text-sm focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15",
          error ? "border-red-500" : "border-border",
        )}
      />
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

type FetchState = { kind: "idle" } | { kind: "loading" } | { kind: "done"; message: string; ok: boolean };

/** Profile links; follower counts fill in automatically when a link is pasted. */
function SocialSection({ t }: { t?: Talent }) {
  const [ig, setIg] = useState(t?.instagram ?? "");
  const [yt, setYt] = useState(t?.youtube ?? "");
  const [igCount, setIgCount] = useState(num(t?.instagramFollowers));
  const [ytCount, setYtCount] = useState(num(t?.youtubeSubscribers));
  const [status, setStatus] = useState<FetchState>({ kind: "idle" });
  const lastFetched = useRef(`${t?.instagram ?? ""}|${t?.youtube ?? ""}`);

  async function fetchStats() {
    const key = `${ig.trim()}|${yt.trim()}`;
    if ((!ig.trim() && !yt.trim()) || key === lastFetched.current) return;
    lastFetched.current = key;
    setStatus({ kind: "loading" });
    try {
      const res = await fetch("/api/admin/fetch-stats", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ youtube: yt.trim(), instagram: ig.trim() }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const data: { youtubeSubscribers: number | null; instagramFollowers: number | null } = await res.json();
      const got: string[] = [];
      if (data.youtubeSubscribers != null) {
        setYtCount(String(data.youtubeSubscribers));
        got.push("YouTube");
      }
      if (data.instagramFollowers != null) {
        setIgCount(String(data.instagramFollowers));
        got.push("Instagram");
      }
      setStatus(
        got.length
          ? { kind: "done", ok: true, message: `Fetched live ${got.join(" & ")} numbers.` }
          : { kind: "done", ok: false, message: "Couldn't fetch numbers automatically. Type them in if you know them." },
      );
    } catch {
      setStatus({ kind: "done", ok: false, message: "Couldn't fetch numbers right now. Type them in if you know them." });
    }
  }

  return (
    <Section title="Social reach" description="Paste profile links. Follower counts fill in by themselves where possible.">
      <TextField name="instagram" label="Instagram link" type="url" value={ig} onChange={(e) => setIg(e.target.value)} onBlur={fetchStats} placeholder="https://instagram.com/…" />
      <TextField name="instagramFollowers" label="Instagram followers" value={igCount} onChange={(e) => setIgCount(e.target.value)} inputMode="numeric" placeholder="Auto" />
      <TextField name="youtube" label="YouTube link" type="url" value={yt} onChange={(e) => setYt(e.target.value)} onBlur={fetchStats} placeholder="https://youtube.com/@…" />
      <TextField name="youtubeSubscribers" label="YouTube subscribers" value={ytCount} onChange={(e) => setYtCount(e.target.value)} inputMode="numeric" placeholder="Auto" />
      <div aria-live="polite" className="min-h-5 text-sm sm:col-span-2">
        <AnimatePresence mode="wait">
          {status.kind !== "idle" && (
            <motion.p
              key={status.kind === "done" ? status.message : "loading"}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className={cn("flex items-center gap-2", status.kind === "done" && status.ok ? "text-emerald-500" : "text-fg-muted")}
            >
              {status.kind === "loading" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Fetching live numbers…
                </>
              ) : (
                <>
                  {status.ok && <CheckCircle2 className="h-4 w-4" aria-hidden />}
                  {status.message}
                </>
              )}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </Section>
  );
}

/** One switch to go live: turning it on also records that the talent agreed to be listed. */
function PublishSection({ t }: { t?: Talent }) {
  const [live, setLive] = useState(!!(t?.published && t?.consent));
  const error = useFieldError("consent");
  return (
    <Section title="Publish">
      <input type="hidden" name="published" value={live ? "on" : ""} />
      <input type="hidden" name="consent" value={live || t?.consent ? "on" : ""} />
      <Switch
        checked={live}
        onChange={setLive}
        label="Show on website"
        hint="By turning this on you confirm this person agreed to be listed."
        error={error}
      />
      <FeaturedSwitch defaultChecked={!!t?.featured} />
    </Section>
  );
}

function FeaturedSwitch({ defaultChecked }: { defaultChecked: boolean }) {
  const [on, setOn] = useState(defaultChecked);
  return (
    <>
      <input type="hidden" name="featured" value={on ? "on" : ""} />
      <Switch checked={on} onChange={setOn} label="Feature on home page" hint="Shown first in the home page talent carousel." />
    </>
  );
}

function Switch({ checked, onChange, label, hint, error }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; error?: string }) {
  return (
    <div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-colors duration-300",
          checked ? "border-accent/60 bg-accent/[0.05]" : "border-border hover:border-fg/30",
          error && "border-red-500",
        )}
      >
        <span>
          <span className="block text-sm font-medium">{label}</span>
          {hint && <span className="mt-0.5 block text-xs text-fg-muted">{hint}</span>}
        </span>
        <span aria-hidden className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300", checked ? "bg-accent" : "bg-fg/15")}>
          <motion.span
            className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow"
            animate={{ x: checked ? 20 : 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 32 }}
          />
        </span>
      </button>
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

/** Optional extras, collapsed by default. Still submitted when closed. */
function MoreDetails({ t }: { t?: Talent }) {
  const errors = useFormErrors();
  const hasError = DETAIL_FIELDS.some((f) => errors[f]?.length);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reveal fields the server flagged
    if (hasError) setOpen(true);
  }, [hasError]);

  return (
    <div className="rounded-3xl border border-border bg-bg-elevated">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-4 p-6 text-left sm:px-8"
      >
        <span>
          <span className="block font-sans text-lg font-semibold">More details</span>
          <span className="mt-1 block text-sm text-fg-muted">Optional: bio, location, other socials, page URL and colour.</span>
        </span>
        <ChevronDown className={cn("h-5 w-5 shrink-0 transition-transform duration-300", open && "rotate-180")} aria-hidden />
      </button>
      <div className={cn("grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden" inert={!open}>
          <div className="grid gap-5 px-6 pb-8 sm:grid-cols-2 sm:px-8">
            <TextAreaField name="bio" label="Bio" defaultValue={t?.bio} rows={5} hint="Leave a blank line between paragraphs." />
            <TextField name="location" label="Based in" defaultValue={t?.location ?? ""} placeholder="Mumbai" />
            <TextField name="languages" label="Languages" defaultValue={t?.languages ?? ""} placeholder="Hindi, English" />
            <TextField name="website" label="Website" type="url" defaultValue={t?.website ?? ""} />
            <TextField name="facebook" label="Facebook link" type="url" defaultValue={t?.facebook ?? ""} />
            <TextField name="facebookFollowers" label="Facebook followers" defaultValue={num(t?.facebookFollowers)} inputMode="numeric" />
            <TextField name="x" label="X (Twitter) link" type="url" defaultValue={t?.x ?? ""} />
            <TextField name="xFollowers" label="X followers" defaultValue={num(t?.xFollowers)} inputMode="numeric" />
            <TextField name="slug" label="Page URL" defaultValue={t?.slug} hint="Leave empty to make one from the name." />
            <ColorField name="accent" label="Accent colour" defaultValue={t?.accent} />
          </div>
        </div>
      </div>
    </div>
  );
}
