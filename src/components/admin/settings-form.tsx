"use client";

import { saveSettings } from "@/app/actions/admin";
import type { SiteSettings } from "@/lib/site-settings";
import { AdminForm, Section, TextAreaField, TextField } from "./admin-form";

export function SettingsForm({ settings: s }: { settings: SiteSettings }) {
  return (
    <AdminForm action={saveSettings}>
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
