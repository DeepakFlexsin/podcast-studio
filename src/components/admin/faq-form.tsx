"use client";

import { useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteFaq, saveFaq } from "@/app/actions/admin";
import { faqPages } from "@/lib/validation";
import type { Faq } from "@/generated/prisma/client";
import { AdminForm, Section, SelectField, TextAreaField, TextField, ToggleField } from "./admin-form";

export const faqPageLabels: Record<(typeof faqPages)[number], string> = {
  home: "Home page",
  talent: "Talent page",
  services: "Services page",
  editing: "Editing page",
  blog: "Blog",
  contact: "Contact page",
};

export function FaqForm({ faq }: { faq?: Faq }) {
  return (
    <AdminForm action={saveFaq} footer={faq ? <DeleteFaq id={faq.id} /> : undefined}>
      {faq && <input type="hidden" name="id" value={faq.id} />}
      <Section title="Question & answer" description="Shown in the FAQ accordion and sent to Google as FAQ structured data.">
        <TextField name="question" label="Question" defaultValue={faq?.question} required className="sm:col-span-2" />
        <TextAreaField name="answer" label="Answer" defaultValue={faq?.answer} required rows={6} hint="Plain text. Line breaks are kept." />
        <SelectField name="page" label="Show on" defaultValue={faq?.page ?? "home"}>
          {faqPages.map((p) => (
            <option key={p} value={p}>
              {faqPageLabels[p]}
            </option>
          ))}
        </SelectField>
        <TextField name="order" label="Sort order" defaultValue={String(faq?.order ?? 0)} inputMode="numeric" hint="Lower numbers appear first." />
        <ToggleField name="published" label="Published" hint="Visible on the website." defaultChecked={faq?.published ?? true} />
      </Section>
    </AdminForm>
  );
}

function DeleteFaq({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => confirm("Delete this question? This can't be undone.") && start(() => deleteFaq(id))}
      className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-red-500 hover:bg-red-500/10"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Trash2 className="h-4 w-4" aria-hidden />} Delete
    </button>
  );
}
