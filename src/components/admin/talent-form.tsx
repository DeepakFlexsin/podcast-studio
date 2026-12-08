"use client";

import { saveItem } from "@/app/actions/admin";
import { talentCategories } from "@/config/categories";
import { AdminForm, ColorField, Section, TextAreaField, TextField, ToggleField } from "./admin-form";
import { ImageField } from "./image-field";
import type { Talent } from "@/generated/prisma/client";
import { useRef, useState } from "react";
import { Loader2 } from "lucide-react";

const num = (n: number | null | undefined) => (n ? String(n) : "");

export function TalentForm({ talent, footer }: { talent?: Talent; footer?: React.ReactNode }) {
  const t = talent;

  const [ytSubs, setYtSubs] = useState(num(t?.youtubeSubscribers));
  const [igFollowers, setIgFollowers] = useState(num(t?.instagramFollowers));
  const [fetching, setFetching] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  function getVal(name: string) {
    return sectionRef.current?.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.value.trim() ?? "";
  }

  async function fetchStats() {
    const youtube = getVal("youtube");
    const instagram = getVal("instagram");
    if (!youtube && !instagram) return;
    setFetching(true);
    try {
      const res = await fetch("/api/admin/fetch-stats", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ youtube, instagram }),
      });
      const data = await res.json();
      if (data.youtubeSubscribers != null) setYtSubs(String(data.youtubeSubscribers));
      if (data.instagramFollowers != null) setIgFollowers(String(data.instagramFollowers));
    } finally {
      setFetching(false);
    }
  }

  return (
    <AdminForm action={saveItem.bind(null, "talent")} footer={footer}>
      {t && <input type="hidden" name="id" value={t.id} />}

      <Section title="Profile" description="What visitors see on the card and profile page.">
        <TextField name="name" label="Full name" defaultValue={t?.name} required />
        <TextField name="category" label="Category" defaultValue={t?.category} required list="talent-categories" hint="e.g. Actor, Influencer, Athlete" />
        <datalist id="talent-categories">
          {talentCategories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <TextField name="headline" label="Headline" defaultValue={t?.headline} required className="sm:col-span-2" hint="One line, shown on cards (max 160 characters)." />
        <TextAreaField name="bio" label="Bio" defaultValue={t?.bio} required rows={6} hint="Leave a blank line between paragraphs." />
        <ImageField name="imageUrl" label="Portrait photo" defaultValue={t?.imageUrl} aspect="aspect-[3/4] max-w-60" />
        <ColorField name="accent" label="Accent colour" defaultValue={t?.accent} />
      </Section>

      <div ref={sectionRef}>
        <Section title="Social channels" description="Paste the profile links — follower counts are fetched automatically when you leave the URL field.">
          <TextField name="instagram" label="Instagram URL" defaultValue={t?.instagram ?? ""} type="url" onBlur={fetchStats} />
          <TextField name="instagramFollowers" label="Instagram followers" value={igFollowers} onChange={(e) => setIgFollowers(e.target.value)} inputMode="numeric" />
          <TextField name="youtube" label="YouTube URL" defaultValue={t?.youtube ?? ""} type="url" onBlur={fetchStats} />
          <TextField name="youtubeSubscribers" label="YouTube subscribers" value={ytSubs} onChange={(e) => setYtSubs(e.target.value)} inputMode="numeric" />
          <TextField name="facebook" label="Facebook URL" defaultValue={t?.facebook ?? ""} type="url" />
          <TextField name="facebookFollowers" label="Facebook followers" defaultValue={num(t?.facebookFollowers)} inputMode="numeric" />
          {fetching && (
            <p className="flex items-center gap-2 text-sm text-fg-muted sm:col-span-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Fetching live stats...
            </p>
          )}
        </Section>
      </div>

      <Section title="Visibility">
        <TextField name="slug" label="URL slug" defaultValue={t?.slug} hint="Leave empty to generate from the name." />
        <ToggleField name="published" label="Published" hint="Visible on the website." defaultChecked={t?.published} />
        <ToggleField name="featured" label="Featured" hint="Shown on the home page carousel." defaultChecked={t?.featured} />
      </Section>
    </AdminForm>
  );
}
