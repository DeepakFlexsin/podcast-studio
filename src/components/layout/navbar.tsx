"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, UserRound, X } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { mainNav } from "@/config/site";
import { waLink } from "@/lib/site-settings";
import { useSettings } from "@/components/providers/settings-provider";
import { cn } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { Magnetic } from "@/components/motion/magnetic";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { lockScroll } from "@/components/providers/smooth-scroll";
import { CyclingLabel } from "./cycling-label";

/** Desktop links. Reads the URL, so it's rendered inside <Suspense> (see Navbar). */
function DesktopLinks() {
  const pathname = usePathname();
  return <LinkList activePath={pathname} />;
}

function LinkList({ activePath }: { activePath?: string }) {
  return (
    <ul className="flex items-center gap-1">
      {mainNav.map((item) => {
        const active = activePath ? (item.href === "/" ? activePath === "/" : activePath === item.href || activePath.startsWith(`${item.href}/`)) : false;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative rounded-full px-4 py-2 text-sm font-medium text-fg-muted transition-colors hover:text-fg",
                active && "text-fg",
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-fg/[0.07]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              {item.href === "/talent" ? <CyclingLabel /> : item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function Navbar() {
  const settings = useSettings();
  const wa = waLink(settings);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();

  // Hide on scroll down, reveal on scroll up; add a backdrop once scrolled.
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > prev && y > 400 && !open);
  });

  // Lock body scroll and allow Esc to close the mobile menu.
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <motion.header
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5"
    >
      <nav
        aria-label="Main"
        className={cn(
          "mx-auto flex h-16 max-w-7xl items-center justify-between rounded-full border px-4 transition-[background,border-color,backdrop-filter] duration-500 sm:px-6",
          scrolled || open ? "border-border bg-bg/75 backdrop-blur-xl" : "border-transparent",
        )}
      >
        <Logo name={settings.name} />

        <div className="hidden lg:block">
          <Suspense fallback={<LinkList />}>
            <DesktopLinks />
          </Suspense>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/account"
            aria-label="My account & bookings"
            title="My bookings"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-fg/5 hover:text-fg"
          >
            <UserRound className="h-5 w-5" aria-hidden />
          </Link>
          <div className="hidden sm:block">
            <Magnetic>
              <ButtonLink href="/contact" size="sm">
                Start a project
              </ButtonLink>
            </Magnetic>
          </div>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            data-lenis-prevent
            className="mx-auto mt-2 max-h-[calc(100svh-6rem)] max-w-7xl overflow-y-auto overscroll-contain rounded-[var(--radius-card)] border border-border bg-bg/95 p-6 backdrop-blur-xl lg:hidden"
          >
            <ul className="flex flex-col">
              {mainNav.map((item, i) => (
                <li key={item.href} className="overflow-hidden border-b border-border">
                  <motion.div
                    initial={{ y: "110%", rotate: 3 }}
                    animate={{ y: "0%", rotate: 0 }}
                    transition={{ delay: 0.05 + 0.05 * i, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="group flex items-baseline gap-3 py-4 font-display text-[clamp(1.6rem,7vw,2.25rem)] font-semibold active:text-accent"
                    >
                      <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                      <span className="transition-transform duration-300 group-hover:translate-x-1">
                        {item.href === "/talent" ? <CyclingLabel /> : item.label}
                      </span>
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-3">
              <ButtonLink href="/contact" onClick={() => setOpen(false)}>
                Start a project
              </ButtonLink>
              <ButtonLink href="/account" variant="secondary" onClick={() => setOpen(false)}>
                <UserRound className="h-4 w-4" aria-hidden /> My bookings
              </ButtonLink>
              {wa && (
                <ButtonLink href={wa} variant="secondary">
                  Chat on WhatsApp
                </ButtonLink>
              )}
              {settings.phone && <p className="pt-2 text-center text-sm text-fg-muted">{settings.phone}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
