"use client";

import { saveItem } from "@/app/actions/admin";
import { categoryLabels } from "@/config/categories";
import { serviceIcons } from "@/components/shared/service-icon";
import { AdminForm, Section, SelectField, TextAreaField, TextField, ToggleField } from "./admin-form";
import type { Service } from "@/generated/prisma/client";

export function ServiceForm({ service, footer }: { service?: Service; footer?: React.ReactNode }) {
  const s = service;
  return (
    <AdminForm action={saveItem.bind(null, "service")} footer={footer}>
      {s && <input type="hidden" name="id" value={s.id} />}

      <Section title="Service">
        <TextField name="title" label="Title" defaultValue={s?.title} required />
        <SelectField name="category" label="Category" defaultValue={s?.category ?? "software"} required>
          {Object.entries(categoryLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <TextField name="summary" label="One-line summary" defaultValue={s?.summary} required className="sm:col-span-2" />
        <TextAreaField name="description" label="Full description" defaultValue={s?.description} required rows={6} hint="Leave a blank line between paragraphs." />
        <TextAreaField name="features" label="What's included" defaultValue={s?.features} rows={5} hint="One item per line." />
        <TextAreaField name="tags" label="Tech stack / tags" defaultValue={s?.tags} rows={3} hint="One per line, e.g. Next.js. Software tags also feed the “Our stack” marquee." />
        <SelectField name="icon" label="Icon" defaultValue={s?.icon ?? "sparkles"}>
          {Object.keys(serviceIcons).map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </SelectField>
      </Section>

      <Section title="Pricing">
        <TextField name="startingPrice" label="Starting price (₹)" defaultValue={s?.startingPrice ? String(s.startingPrice) : ""} inputMode="numeric" hint="Leave empty for “Custom quote”." />
        <TextField name="priceNote" label="Price note" defaultValue={s?.priceNote ?? ""} hint="e.g. per project, per month" />
      </Section>

      <Section title="Visibility">
        <ToggleField name="published" label="Published" defaultChecked={s ? s.published : true} />
        <ToggleField name="featured" label="Featured" hint="Listed first on the home page." defaultChecked={s?.featured} />
        <TextField name="order" label="Sort order" defaultValue={String(s?.order ?? 0)} inputMode="numeric" />
        <TextField name="slug" label="URL slug" defaultValue={s?.slug} hint="Leave empty to generate from the title." />
      </Section>
    </AdminForm>
  );
}
