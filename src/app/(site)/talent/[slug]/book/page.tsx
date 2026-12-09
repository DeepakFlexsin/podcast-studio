import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, CalendarCheck, Clock, Mail, MapPin } from "lucide-react";
import { getTalentBySlug } from "@/lib/data";
import { requireClient } from "@/lib/client-auth";
import { compactNumber, toList } from "@/lib/list";
import { todayIST } from "@/lib/validation";
import { getBusySlots } from "@/lib/bookings";
import { Container } from "@/components/ui/container";
import { MediaImage } from "@/components/shared/media-image";
import { BookingForm } from "@/components/account/booking-form";

export async function generateMetadata({ params }: PageProps<"/talent/[slug]/book">): Promise<Metadata> {
  const { slug } = await params;
  const t = await getTalentBySlug(slug);
  return {
    title: t ? `Book ${t.name}` : "Book a creator",
    robots: { index: false, follow: true },
    alternates: { canonical: `/talent/${slug}` },
  };
}

const steps = [
  { Icon: Mail, text: "You get an email confirming we received your request." },
  { Icon: Clock, text: "We check availability and reply with a quote within 24 hours." },
  { Icon: CalendarCheck, text: "Track the status anytime under My bookings." },
];

export default function BookTalentPage({ params }: PageProps<"/talent/[slug]/book">) {
  return (
    <section className="relative overflow-x-clip pt-32 pb-24 sm:pt-40">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-accent/10 blur-[140px]" />
      <Suspense fallback={<Skeleton />}>
        <BookTalent params={params} />
      </Suspense>
    </section>
  );
}

async function BookTalent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [t, client] = await Promise.all([getTalentBySlug(slug), requireClient(`/talent/${slug}/book`)]);
  if (!t) notFound();
  const busy = await getBusySlots(t.id);

  const reach = t.reach ?? 0;
  return (
    <Container className="max-w-6xl">
      <Link href={`/talent/${t.slug}`} className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm text-fg-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to {t.name}
      </Link>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Booking request</p>
          <h1 className="mt-3 font-display text-3xl font-semibold leading-tight break-words sm:text-5xl">
            Book <span className="text-accent">{t.name}</span>
          </h1>
          <p className="mt-3 text-fg-muted">
            Signed in as <span className="font-medium text-fg">{client.email}</span>. Takes under a minute.
          </p>
          <div className="mt-8">
            <BookingForm
              talent={{ id: t.id, slug: t.slug, name: t.name }}
              offerings={toList(t.offerings)}
              phone={client.phone}
              minDate={todayIST()}
              busy={busy}
            />
          </div>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-border bg-bg-elevated">
            <div className="relative aspect-[4/3]">
              <MediaImage src={t.imageUrl} alt={t.name} accent={t.accent} sizes="22rem" className="absolute inset-0" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent" />
              <div className="absolute inset-x-4 bottom-4 text-white">
                <p className="flex items-center gap-1.5 text-lg font-semibold">
                  {t.name} <BadgeCheck className="h-4 w-4" aria-label="Verified" />
                </p>
                <p className="text-sm text-white/80">{t.category}</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-px border-b border-border bg-border text-sm">
              <div className="bg-bg-elevated p-4">
                <dt className="text-xs text-fg-muted">Followers</dt>
                <dd className="mt-1 font-semibold tabular-nums">{reach ? compactNumber(reach) : "—"}</dd>
              </div>
              <div className="bg-bg-elevated p-4">
                <dt className="text-xs text-fg-muted">We reply</dt>
                <dd className="mt-1 font-semibold">Within 24 hours</dd>
              </div>
              {t.location && (
                <div className="col-span-2 flex items-center gap-2 bg-bg-elevated p-4 text-fg-muted">
                  <MapPin className="h-4 w-4" aria-hidden /> Based in {t.location}
                </div>
              )}
            </dl>
            <div className="p-5">
              <p className="text-sm font-semibold">What happens next</p>
              <ol className="mt-4 space-y-4">
                {steps.map(({ Icon, text }) => (
                  <li key={text} className="flex gap-3 text-sm text-fg-muted">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="pt-1.5">{text}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </aside>
      </div>
    </Container>
  );
}

function Skeleton() {
  return (
    <Container className="max-w-6xl" aria-busy>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-4">
          <div className="h-4 w-32 animate-pulse rounded bg-fg/10" />
          <div className="h-12 w-2/3 animate-pulse rounded bg-fg/10" />
          <div className="mt-8 h-[32rem] animate-pulse rounded-[var(--radius-card)] border border-border bg-bg-elevated" />
        </div>
        <div className="h-[30rem] animate-pulse rounded-[var(--radius-card)] border border-border bg-bg-elevated" />
      </div>
    </Container>
  );
}
