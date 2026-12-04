"use client";

import { saveItem } from "@/app/actions/admin";
import { categoryLabels } from "@/config/categories";
import { AdminForm, ColorField, Section, SelectField, TextAreaField, TextField, ToggleField } from "./admin-form";
import { GalleryField, ImageField } from "./image-field";
import type { Work } from "@/generated/prisma/client";

export function WorkForm({ work, footer }: { work?: Work; footer?: React.ReactNode }) {
  const w = work;
  return (
    <AdminForm action={saveItem.bind(null, "work")} footer={footer}>
      {w && <input type="hidden" name="id" value={w.id} />}

      <Section title="Project">
        <TextField name="title" label="Project title" defaultValue={w?.title} required />
        <TextField name="client" label="Client" defaultValue={w?.client} required />
        <SelectField name="category" label="Category" defaultValue={w?.category ?? "software"} required>
          {Object.entries(categoryLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <TextField name="year" label="Year" defaultValue={String(w?.year ?? 2026)} inputMode="numeric" required />
        <TextField name="summary" label="Summary" defaultValue={w?.summary} required className="sm:col-span-2" hint="One or two sentences, shown on cards." />
        <TextField name="liveUrl" label="Live URL" defaultValue={w?.liveUrl ?? ""} type="url" className="sm:col-span-2" />
      </Section>

      <Section title="Images" description="The cover is used on cards, the stacked showcase and the case-study header.">
        <div className="sm:col-span-2">
          <ImageField name="coverUrl" label="Cover image" defaultValue={w?.coverUrl} />
        </div>
        <div className="sm:col-span-2">
          <GalleryField name="gallery" defaultValue={w?.gallery} />
        </div>
        <ColorField name="accent" label="Accent colour" defaultValue={w?.accent} />
      </Section>

      <Section title="Case study" description="Leave a blank line between paragraphs.">
        <TextAreaField name="problem" label="The challenge" defaultValue={w?.problem} rows={4} />
        <TextAreaField name="solution" label="What we did" defaultValue={w?.solution} rows={4} />
        <TextAreaField name="result" label="The result" defaultValue={w?.result} rows={4} />
        <TextAreaField name="metrics" label="Key numbers" defaultValue={w?.metrics} rows={3} hint="One per line as value|label, e.g. 3×|Conversion rate" />
        <TextAreaField name="tags" label="Services / tech tags" defaultValue={w?.tags} rows={3} hint="One per line." />
      </Section>

      <Section title="Visibility">
        <ToggleField name="published" label="Published" defaultChecked={w ? w.published : true} />
        <ToggleField name="featured" label="Featured" hint="Appears in the stacked showcase on Home and Work." defaultChecked={w?.featured} />
        <TextField name="order" label="Sort order" defaultValue={String(w?.order ?? 0)} inputMode="numeric" />
        <TextField name="slug" label="URL slug" defaultValue={w?.slug} hint="Leave empty to generate from the title." />
      </Section>
    </AdminForm>
  );
}
