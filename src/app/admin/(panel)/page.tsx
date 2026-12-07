import Link from "next/link";
import { ArrowUpRight, Briefcase, CalendarCheck, Clapperboard, Inbox, Sparkles, Star } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "./page-header";
import { StatusBadge } from "./enquiries/status-badge";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await requireAdmin();
  const [pendingBookings, bookingCount, newCount, enquiryCount, talentCount, serviceCount, workCount, videoCount, recent] = await Promise.all([
    db.booking.count({ where: { status: "pending" } }),
    db.booking.count(),
    db.enquiry.count({ where: { status: "new" } }),
    db.enquiry.count(),
    db.talent.count({ where: { published: true } }),
    db.service.count({ where: { published: true } }),
    db.work.count({ where: { published: true } }),
    db.video.count({ where: { published: true } }),
    db.enquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { talent: { select: { name: true } }, service: { select: { title: true } } },
    }),
  ]);

  const cards = [
    { label: "Pending bookings", value: pendingBookings, sub: `${bookingCount} total`, href: "/admin/bookings?status=pending", Icon: CalendarCheck, hot: pendingBookings > 0 },
    { label: "New enquiries", value: newCount, sub: `${enquiryCount} total`, href: "/admin/enquiries?status=new", Icon: Inbox, hot: newCount > 0 },
    { label: "Live talent", value: talentCount, sub: "published profiles", href: "/admin/talent", Icon: Star },
    { label: "Live services", value: serviceCount, sub: "published", href: "/admin/services", Icon: Sparkles },
    { label: "Live videos", value: videoCount, sub: "editing showcase", href: "/admin/videos", Icon: Clapperboard },
    { label: "Live projects", value: workCount, sub: "in portfolio", href: "/admin/work", Icon: Briefcase },
  ];

  return (
    <>
      <PageHeader title="Welcome back" description={`Signed in as ${session.email}`} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ label, value, sub, href, Icon, hot }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-3xl border border-border bg-bg-elevated p-6 transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-fg/25"
          >
            <div className="flex items-center justify-between">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${hot ? "bg-accent text-accent-fg" : "bg-accent-soft text-accent"}`}>
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <ArrowUpRight className="h-4 w-4 text-fg-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </div>
            <p className="mt-6 font-display text-4xl font-semibold">{value}</p>
            <p className="mt-1 text-sm font-medium">{label}</p>
            <p className="text-xs text-fg-muted">{sub}</p>
          </Link>
        ))}
      </div>

      <section className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-sans text-lg font-semibold tracking-normal">Latest enquiries</h2>
          <Link href="/admin/enquiries" className="text-sm text-accent">
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-border p-10 text-center text-fg-muted">
            No enquiries yet. They&apos;ll appear here when someone submits a booking or contact form.
          </p>
        ) : (
          <ul className="divide-y divide-border rounded-3xl border border-border bg-bg-elevated">
            {recent.map((e) => (
              <li key={e.id}>
                <Link href={`/admin/enquiries#${e.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-4 hover:bg-fg/[0.03]">
                  <StatusBadge status={e.status} />
                  <span className="font-medium">{e.name}</span>
                  <span className="text-sm text-fg-muted">
                    {e.talent ? `Talent: ${e.talent.name}` : e.service ? e.service.title : "General enquiry"}
                  </span>
                  <span className="ml-auto text-xs text-fg-muted">{e.createdAt.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
