import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { SidebarFallback, SidebarFooter, SidebarLinks } from "@/components/admin/sidebar";

/** Everything that reads the session (cookies) lives inside <Suspense>, as Cache Components requires. */
async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-label="Loading">
      <div className="h-10 w-64 rounded-xl bg-fg/10" />
      <div className="h-28 rounded-3xl bg-fg/5" />
      <div className="h-28 rounded-3xl bg-fg/5" />
    </div>
  );
}

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const { name } = await getSettings();
  return (
    <div className="lg:flex">
      <aside className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border bg-bg/90 px-4 py-3 backdrop-blur lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:items-stretch lg:border-r lg:border-b-0 lg:px-4 lg:py-6">
        <div className="flex items-center gap-4 lg:flex-col lg:items-stretch lg:gap-8">
          <Link href="/admin" className="hidden items-center gap-2 px-3 font-display text-lg font-semibold lg:flex">
            <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-accent" />
            {name} admin
          </Link>
          <nav aria-label="Admin">
            <Suspense fallback={<SidebarFallback />}>
              <SidebarLinks />
            </Suspense>
          </nav>
        </div>
        <SidebarFooter />
      </aside>
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto max-w-5xl">
          <Suspense fallback={<PageSkeleton />}>
            <Gate>{children}</Gate>
          </Suspense>
        </div>
      </main>
    </div>
  );
}
