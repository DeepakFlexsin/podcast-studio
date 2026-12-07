import Link from "next/link";
import { Mail, MailCheck, MailX, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { updateEnquiry } from "@/app/actions/admin";
import { enquiryStatuses } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PageHeader } from "../page-header";
import { StatusBadge } from "./status-badge";
import { DeleteEnquiry } from "./delete-enquiry";

export const metadata = { title: "Enquiries" };

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  await requireAdmin();
  const { status } = await searchParams;
  const filter = typeof status === "string" && (enquiryStatuses as readonly string[]).includes(status) ? status : undefined;

  const [enquiries, counts] = await Promise.all([
    db.enquiry.findMany({
      where: filter ? { status: filter } : undefined,
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { talent: { select: { name: true, slug: true } }, service: { select: { title: true, slug: true } } },
    }),
    db.enquiry.groupBy({ by: ["status"], _count: true }),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const total = counts.reduce((n, c) => n + c._count, 0);

  return (
    <>
      <PageHeader title="Enquiries" description="Bookings and leads from every form on the site." />

      <nav aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
        {[undefined, ...enquiryStatuses].map((s) => (
          <Link
            key={s ?? "all"}
            href={s ? `/admin/enquiries?status=${s}` : "/admin/enquiries"}
            aria-current={filter === s ? "page" : undefined}
            className={cn(
              "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm capitalize",
              filter === s ? "border-accent bg-accent text-accent-fg" : "border-border text-fg-muted hover:text-fg",
            )}
          >
            {s ?? "all"} <span className="text-xs opacity-75">{s ? countOf(s) : total}</span>
          </Link>
        ))}
      </nav>

      {enquiries.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-12 text-center text-fg-muted">No enquiries here.</p>
      ) : (
        <ul className="space-y-4">
          {enquiries.map((e) => (
            <li key={e.id} id={e.id} className="scroll-mt-24 rounded-3xl border border-border bg-bg-elevated p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={e.status} />
                    <span className="text-xs text-fg-muted">
                      {e.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </span>
                  </div>
                  <h2 className="mt-2 font-sans text-lg font-semibold tracking-normal">
                    {e.name}
                    {e.company && <span className="font-normal text-fg-muted"> · {e.company}</span>}
                  </h2>
                  <p className="text-sm text-accent">
                    {e.talent ? (
                      <Link href={`/talent/${e.talent.slug}`} target="_blank">
                        Talent booking: {e.talent.name}
                      </Link>
                    ) : e.service ? (
                      <Link href={`/services/${e.service.slug}`} target="_blank">
                        Service: {e.service.title}
                      </Link>
                    ) : (
                      "General enquiry"
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href={`mailto:${e.email}`} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm hover:border-fg/40">
                    <Mail className="h-4 w-4" aria-hidden /> {e.email}
                  </a>
                  {e.phone && (
                    <a
                      href={`https://wa.me/${e.phone.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm hover:border-fg/40"
                    >
                      <Phone className="h-4 w-4" aria-hidden /> {e.phone}
                    </a>
                  )}
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line rounded-2xl bg-bg p-4 leading-relaxed">{e.message}</p>
              {e.notifiedAt ? (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-emerald-500">
                  <MailCheck className="h-3.5 w-3.5" aria-hidden /> Emailed to the team
                </p>
              ) : e.notifyError ? (
                <p className="mt-3 flex items-start gap-1.5 text-xs text-red-500">
                  <MailX className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span>
                    Email not sent: {e.notifyError}{" "}
                    <Link href="/admin/settings" className="underline">
                      Check email settings
                    </Link>
                  </span>
                </p>
              ) : null}
              {(e.budget || e.eventDate) && (
                <p className="mt-3 flex flex-wrap gap-x-6 text-sm text-fg-muted">
                  {e.budget && <span>Budget: {e.budget}</span>}
                  {e.eventDate && <span>Date / timeline: {e.eventDate}</span>}
                </p>
              )}

              <form action={updateEnquiry.bind(null, e.id)} className="mt-5 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-end">
                <label className="flex flex-col gap-1.5 text-sm">
                  <span className="font-medium">Status</span>
                  <select name="status" defaultValue={e.status} className="min-h-10 rounded-xl border border-border bg-bg px-3 capitalize">
                    {enquiryStatuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-1 flex-col gap-1.5 text-sm">
                  <span className="font-medium">Private note</span>
                  <input name="adminNote" defaultValue={e.adminNote ?? ""} placeholder="e.g. Quoted ₹4L, follow up Friday" className="min-h-10 rounded-xl border border-border bg-bg px-3" />
                </label>
                <Button type="submit" size="sm" variant="secondary" className="h-10">
                  Update
                </Button>
                <DeleteEnquiry id={e.id} name={e.name} />
              </form>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
