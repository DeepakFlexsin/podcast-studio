"use client";

import { useState } from "react";
import { saveItem } from "@/app/actions/admin";
import { videoCategories } from "@/config/categories";
import { AdminForm, ColorField, Section, SelectField, TextAreaField, TextField, ToggleField } from "./admin-form";
import { ImageField } from "./image-field";
import { VideoField } from "./video-field";
import type { Video } from "@/generated/prisma/client";

export function VideoForm({ video, footer }: { video?: Video; footer?: React.ReactNode }) {
  const v = video;
  const [format, setFormat] = useState(v?.format ?? "vertical");
  const [duration, setDuration] = useState(v?.duration ?? "");
  const [poster, setPoster] = useState(v?.posterUrl ?? "");

  return (
    <AdminForm action={saveItem.bind(null, "video")} footer={footer}>
      {v && <input type="hidden" name="id" value={v.id} />}

      <Section title="Video" description="Upload the final edit. Format and duration fill in automatically.">
        <div className="sm:col-span-2">
          <VideoField
            name="videoUrl"
            label="Final edit"
            defaultValue={v?.videoUrl}
            onMeta={(m) => {
              setFormat(m.format);
              if (m.duration) setDuration(m.duration);
            }}
            onPoster={setPoster}
          />
        </div>
        <TextField
          name="embedUrl"
          label="…or YouTube / Vimeo link"
          defaultValue={v?.embedUrl ?? ""}
          type="url"
          className="sm:col-span-2"
          hint="Used when you don't upload a file. The thumbnail comes from YouTube automatically."
        />
        <ImageField name="posterUrl" label="Thumbnail" value={poster} onChange={setPoster} aspect={format === "vertical" ? "aspect-[9/16] max-w-56" : "aspect-video"} />
        <div className="flex flex-col gap-5">
          <SelectField name="format" label="Format" value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="vertical">Vertical 9:16 (Reels / Shorts)</option>
            <option value="horizontal">Horizontal 16:9 (YouTube / ads)</option>
            <option value="square">Square 1:1</option>
          </SelectField>
          <TextField name="duration" label="Duration" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="0:45" />
        </div>
      </Section>

      <Section
        title="Before / after (optional)"
        description="Upload the raw footage too and visitors get a drag slider comparing raw vs your edit. The most convincing proof of editing skill."
      >
        <div className="sm:col-span-2">
          <VideoField name="beforeUrl" label="Raw footage" defaultValue={v?.beforeUrl} hint="Same length and framing as the edit works best." />
        </div>
      </Section>

      <Section title="Details">
        <TextField name="title" label="Title" defaultValue={v?.title} required />
        <TextField name="client" label="Client / channel" defaultValue={v?.client} />
        <SelectField name="category" label="Category" defaultValue={v?.category ?? "reels"} required>
          {Object.entries(videoCategories).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <TextField name="views" label="Views" defaultValue={v?.views ? String(v.views) : ""} inputMode="numeric" hint="Optional. Shown as e.g. “1.2M views”." />
        <TextAreaField name="description" label="Description" defaultValue={v?.description} rows={3} hint="What you did: hook, captions, grade, motion graphics…" />
        <TextAreaField name="tools" label="Tools used" defaultValue={v?.tools} rows={3} hint="One per line, e.g. Premiere Pro. Feeds the tools marquee." />
        <ColorField name="accent" label="Accent colour" defaultValue={v?.accent} />
      </Section>

      <Section title="Visibility">
        <ToggleField name="published" label="Published" defaultChecked={v ? v.published : true} />
        <ToggleField
          name="featured"
          label="Featured"
          hint="Featured horizontal edits play in the giant-letters hero; vertical ones lead the reels rail."
          defaultChecked={v?.featured}
        />
        <TextField name="order" label="Sort order" defaultValue={String(v?.order ?? 0)} inputMode="numeric" />
        <TextField name="slug" label="URL slug" defaultValue={v?.slug} hint="Leave empty to generate from the title." />
      </Section>
    </AdminForm>
  );
}
