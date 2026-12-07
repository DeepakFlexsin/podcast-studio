"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Briefcase, CalendarCheck, Clapperboard, Settings, ExternalLink, HelpCircle, Inbox, LayoutDashboard, LogOut, Newspaper, Sparkles, Star } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export const adminNav = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", Icon: CalendarCheck },
  { href: "/admin/enquiries", label: "Enquiries", Icon: Inbox },
  { href: "/admin/talent", label: "Talent", Icon: Star },
  { href: "/admin/services", label: "Services", Icon: Sparkles },
  { href: "/admin/videos", label: "Videos", Icon: Clapperboard },
  { href: "/admin/work", label: "Work", Icon: Briefcase },
  { href: "/admin/blog", label: "Blog", Icon: Newspaper },
  { href: "/admin/faqs", label: "FAQs", Icon: HelpCircle },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];

function NavLinks({ active }: { active?: string }) {
  return (
    <ul className="flex gap-1 lg:flex-col">
      {adminNav.map(({ href, label, Icon }) => {
        const isActive = active ? (href === "/admin" ? active === href : active.startsWith(href)) : false;
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                isActive ? "text-fg" : "text-fg-muted hover:text-fg",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="admin-nav"
                  className="absolute inset-0 -z-10 rounded-xl bg-fg/[0.07]"
                  transition={{ type: "spring", stiffness: 400, damping: 34 }}
                />
              )}
              <Icon className="h-4 w-4" aria-hidden />
              <span className="hidden sm:inline">{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function SidebarLinks() {
  return <NavLinks active={usePathname()} />;
}

export function SidebarFallback() {
  return <NavLinks />;
}

export function SidebarFooter() {
  return (
    <div className="flex items-center gap-2 lg:flex-col lg:items-stretch">
      <Link
        href="/"
        target="_blank"
        className="hidden min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-fg-muted hover:text-fg lg:flex"
      >
        <ExternalLink className="h-4 w-4" aria-hidden /> View website
      </Link>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <form action={logout}>
          <button
            type="submit"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-4 text-sm text-fg-muted hover:text-fg"
          >
            <LogOut className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Log out</span>
          </button>
        </form>
      </div>
    </div>
  );
}
