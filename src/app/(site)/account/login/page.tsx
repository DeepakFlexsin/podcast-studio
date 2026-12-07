import type { Metadata } from "next";
import { Suspense } from "react";
import { CalendarCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/container";
import { AuthForm } from "@/components/account/auth-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in or create an account to book creators and track your bookings.",
  robots: { index: false, follow: false },
};

const perks = [
  { Icon: CalendarCheck, title: "Book in a minute", text: "Pick a creator, a date and what you need." },
  { Icon: Sparkles, title: "Track every request", text: "See pending and confirmed bookings in one place." },
  { Icon: ShieldCheck, title: "Private & secure", text: "Your details are only shared with our booking team." },
];

export default function AccountLoginPage() {
  return (
    <section className="relative overflow-hidden pt-32 pb-24 sm:pt-40">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-accent/15 blur-[140px]" />
      <Container className="grid max-w-5xl items-center gap-12 lg:grid-cols-[1fr_28rem]">
        <div className="hidden lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Client account</p>
          <h2 className="mt-4 font-display text-5xl font-semibold leading-[1.02]">Book the faces your audience already loves.</h2>
          <ul className="mt-10 space-y-6">
            {perks.map(({ Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="text-sm text-fg-muted">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <Suspense fallback={<div className="h-[34rem] animate-pulse rounded-[2rem] border border-border bg-bg-elevated" />}>
          <AuthForm />
        </Suspense>
      </Container>
    </section>
  );
}
