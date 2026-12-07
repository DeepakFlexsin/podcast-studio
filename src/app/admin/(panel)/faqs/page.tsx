import Link from "next/link";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { buttonClasses } from "@/components/ui/button";
import { faqPageLabels } from "@/components/admin/faq-form";
import { FaqRowActions } from "@/components/admin/faq-row-actions";
import { faqPages } from "@/lib/validation";
import { PageHeader } from "../page-header";

export const metadata = { title: "FAQs" };

export default async function AdminFaqsPage() {
  await requireAdmin();
  const rows = await db.faq.findMany({ orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
  const groups = faqPages.map((p) => ({ page: p, items: rows.filter((r) => r.page === p) })).filter((g) => g.items.length);

  return (
    <>
      <PageHeader title="FAQs" description="Questions & answers shown on the website. Each also becomes FAQ rich-result data for Google." />
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-fg-muted">
          {rows.length} {rows.length === 1 ? "question" : "questions"}
        </p>
        <Link href="/admin/faqs/new" className={buttonClasses({ size: "md" })}>
          <Plus className="h-4 w-4" aria-hidden /> Add question
        </Link>
      </div>

      {groups.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-border p-12 text-center text-fg-muted">
          No questions yet. Click <strong className="text-fg">Add question</strong> to create one.
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.page} className="mt-8">
            <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-fg-muted">{faqPageLabels[g.page]}</h2>
            <ul className="mt-3 space-y-3">
              {g.items.map((f, i) => (
                <li key={f.id} className="flex flex-col gap-3 rounded-3xl border border-border bg-bg-elevated p-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <Link href={`/admin/faqs/${f.id}`} className="block font-semibold hover:text-accent">
                      {f.question}
                    </Link>
                    <p className="mt-1 line-clamp-1 text-sm text-fg-muted">{f.answer}</p>
                  </div>
                  <FaqRowActions id={f.id} published={f.published} first={i === 0} last={i === g.items.length - 1} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
