import Link from "next/link";
import { CalendarDays, Mail, MailCheck, MapPin, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { bookingStatuses } from "@/lib/validation";
import { statusStyle, type BookingStatus } from "@/lib/booking-status";
import { cn } from "@/lib/utils";
import { fmtTimeRange } from "@/lib/booking-slots";
import { PageHeader } from "../page-header";
import { BookingUpdateForm } from "./booking-update-form";

export const metadata = { title: "Bookings" };

const fmtDate = (d: Date) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default async function BookingsPage({ searchParams }: PageProps<"/admin/bookings">) {
  await requireAdmin();
  const { status } = await searchParams;
  const filter = typeof status === "string" && (bookingStatuses as readonly string[]).includes(status) ? status : undefined;

  const [bookings, counts, clients] = await Promise.all([
    db.booking.findMany({
      where: filter ? { status: filter } : undefined,
      orderBy: { createdAt: "desc" },
      take: 200,
      include: {
        client: { select: { name: true, email: true, company: true, phone: true } },
        talent: { select: { slug: true } },
      },
    }),
    db.booking.groupBy({ by: ["status"], _count: true }),
    db.client.count(),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  const total = counts.reduce((n, c) => n + c._count, 0);

  return (
    <>
      <PageHeader title="Bookings" description={`Booking requests from signed-in clients · ${clients} client account${clients === 1 ? "" : "s"}.`} />

      <nav aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
        {[undefined, ...bookingStatuses].map((s) => (
          <Link
            key={s ?? "all"}
            href={s ? `/admin/bookings?status=${s}` : "/admin/bookings"}
            aria-current={filter === s ? "page" : undefined}
            className={cn(
              "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm",
              filter === s ? "border-accent bg-accent text-accent-fg" : "border-border text-fg-muted hover:text-fg",
            )}
          >
            {s ? statusStyle[s].label : "All"} <span className="text-xs opacity-75">{s ? countOf(s) : total}</span>
          </Link>
        ))}
      </nav>

      {bookings.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-border p-12 text-center text-fg-muted">No bookings here yet.</p>
      ) : (
        <ul className="space-y-4">
          {bookings.map((b) => {
            const s = statusStyle[b.status as BookingStatus] ?? statusStyle.pending;
            const phone = b.phone || b.client.phone;
            return (
              <li key={b.id} id={b.id} className="scroll-mt-24 rounded-3xl border border-border bg-bg-elevated p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", s.cls)}>{s.label}</span>
                      <span className="text-xs text-fg-muted">
                        Requested {b.createdAt.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                      </span>
                    </div>
                    <h2 className="mt-2 font-sans text-lg font-semibold tracking-normal">
                      {b.talent ? (
                        <Link href={`/talent/${b.talent.slug}`} target="_blank" className="hover:text-accent">
                          {b.talentName}
                        </Link>
                      ) : (
                        b.talentName
                      )}
                      <span className="font-normal text-fg-muted"> · {b.service}</span>
                    </h2>
                    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4 text-accent" aria-hidden /> {fmtDate(b.eventDate)}
                        {fmtTimeRange(b.startTime, b.endTime) && <span className="font-medium">· {fmtTimeRange(b.startTime, b.endTime)}</span>}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-accent" aria-hidden /> {b.city}
                      </span>
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p className="font-semibold">
                      {b.client.name}
                      {b.client.company && <span className="font-normal text-fg-muted"> · {b.client.company}</span>}
                    </p>
                    <div className="mt-2 flex flex-wrap justify-end gap-2">
                      <a href={`mailto:${b.client.email}`} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 hover:border-fg/40">
                        <Mail className="h-4 w-4" aria-hidden /> {b.client.email}
                      </a>
                      {phone && (
                        <a
                          href={`https://wa.me/${phone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 hover:border-fg/40"
                        >
                          <Phone className="h-4 w-4" aria-hidden /> {phone}
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <p className="mt-4 whitespace-pre-line rounded-2xl bg-bg p-4 leading-relaxed">{b.details}</p>
                {b.notifiedAt && (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-emerald-500">
                    <MailCheck className="h-3.5 w-3.5" aria-hidden /> Team notified by email
                  </p>
                )}
                <BookingUpdateForm id={b.id} status={b.status} adminNote={b.adminNote} clientName={b.client.name} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
