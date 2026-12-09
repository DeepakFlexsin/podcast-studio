import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { CalendarDays, CheckCircle2, MapPin, Plus, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { requireClient } from "@/lib/client-auth";
import { statusStyle, type BookingStatus } from "@/lib/booking-status";
import { cn } from "@/lib/utils";
import { fmtTimeRange } from "@/lib/booking-slots";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { MediaImage } from "@/components/shared/media-image";
import { CancelBookingButton, SignOutButton } from "@/components/account/booking-actions";

export const metadata: Metadata = {
  title: "My bookings",
  robots: { index: false, follow: false },
};


const fmtDate = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function AccountPage({ searchParams }: PageProps<"/account">) {
  return (
    <section className="relative overflow-x-clip pt-32 pb-24 sm:pt-40">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-accent/10 blur-[140px]" />
      <Container className="max-w-5xl">
        <Suspense fallback={<Skeleton />}>
          <Dashboard searchParams={searchParams} />
        </Suspense>
      </Container>
    </section>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/account">["searchParams"] }) {
  const client = await requireClient("/account");
  const { booked } = await searchParams;
  const bookings = await db.booking.findMany({
    where: { clientId: client.id },
    orderBy: { createdAt: "desc" },
    include: { talent: { select: { slug: true, imageUrl: true, accent: true, category: true, published: true } } },
  });
  const just = typeof booked === "string" ? bookings.find((b) => b.id === booked) : undefined;
  const counts = bookings.reduce<Record<string, number>>((a, b) => ((a[b.status] = (a[b.status] ?? 0) + 1), a), {});

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">My account</p>
          <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Hi {client.name.split(" ")[0]}</h1>
          <p className="mt-2 text-fg-muted">{client.email}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/talent#roster">
            <Plus className="h-4 w-4" aria-hidden /> Book a creator
          </ButtonLink>
          <SignOutButton />
        </div>
      </div>

      {just && (
        <div role="status" className="mt-10 flex gap-4 rounded-[var(--radius-card)] border border-emerald-500/30 bg-emerald-500/10 p-5">
          <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-500" aria-hidden />
          <div>
            <p className="font-semibold">Request sent for {just.talentName}!</p>
            <p className="mt-1 text-sm text-fg-muted">
              We&apos;ve emailed you a copy. We&apos;ll confirm availability for {fmtDate(just.eventDate)}{just.startTime && just.endTime ? `, ${fmtTimeRange(just.startTime, just.endTime)}` : ""} within 24 hours.
            </p>
          </div>
        </div>
      )}

      {bookings.length > 0 && (
        <dl className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Total", bookings.length],
            ["Pending", counts.pending ?? 0],
            ["Confirmed", counts.confirmed ?? 0],
            ["Completed", counts.completed ?? 0],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-border bg-bg-elevated p-4">
              <dt className="text-xs text-fg-muted">{k}</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      <h2 className="mt-12 text-xl font-semibold">My bookings</h2>
      {bookings.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-border px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
            <Sparkles className="h-6 w-6" aria-hidden />
          </span>
          <p className="mt-5 text-lg font-semibold">No bookings yet</p>
          <p className="mt-1 max-w-sm text-sm text-fg-muted">Browse our creators and influencers, then hit “Book” on anyone you like.</p>
          <ButtonLink href="/talent#roster" className="mt-6">
            Browse creators
          </ButtonLink>
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {bookings.map((b) => {
            const s = statusStyle[b.status as BookingStatus] ?? statusStyle.pending;
            const href = b.talent?.published ? `/talent/${b.talent.slug}` : null;
            return (
              <li
                key={b.id}
                className={cn(
                  "rounded-[var(--radius-card)] border bg-bg-elevated p-5 sm:p-6",
                  b.id === just?.id ? "border-accent/50 ring-4 ring-accent/10" : "border-border",
                )}
              >
                <div className="flex flex-wrap items-start gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl">
                    <MediaImage src={b.talent?.imageUrl} alt={b.talentName} accent={b.talent?.accent} sizes="64px" className="absolute inset-0" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h3 className="text-lg font-semibold">
                        {href ? (
                          <Link href={href} className="hover:text-accent">
                            {b.talentName}
                          </Link>
                        ) : (
                          b.talentName
                        )}
                      </h3>
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", s.cls)}>{s.label}</span>
                    </div>
                    <p className="mt-1 text-sm">{b.service}</p>
                    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4" aria-hidden /> {fmtDate(b.eventDate)}
                        {fmtTimeRange(b.startTime, b.endTime) && <span>· {fmtTimeRange(b.startTime, b.endTime)}</span>}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4" aria-hidden /> {b.city}
                      </span>
                      <span>Requested {fmtDate(b.createdAt)}</span>
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                  <p className="text-sm text-fg-muted">{b.adminNote ? <span className="text-fg">“{b.adminNote}”</span> : s.note}</p>
                  {b.status === "pending" && <CancelBookingButton id={b.id} />}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function Skeleton() {
  return (
    <div className="space-y-6" aria-busy>
      <div className="h-12 w-1/2 animate-pulse rounded bg-fg/10" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-36 animate-pulse rounded-[var(--radius-card)] border border-border bg-bg-elevated" />
      ))}
    </div>
  );
}
