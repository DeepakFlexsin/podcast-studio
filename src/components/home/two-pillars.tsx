import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clapperboard, Code2, Mic } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { ServiceIcon } from "@/components/shared/service-icon";
import type { ServiceCardData } from "@/components/services/service-card";

const HOST_STEPS = [
  { title: "Tell us about your show", body: "Topic, audience, budget and the kind of voice you want." },
  { title: "Pick from a shortlist", body: "Hand-picked hosts with rates and availability in 48 hours." },
  { title: "Record and publish", body: "We handle contracts and run the sessions. You hit publish." },
];

/**
 * What we do, as a bento grid ranked by importance:
 * podcast hosts (big, main) → software development → video editing.
 * Services listed in each card come from /admin.
 */
export function TwoPillars({ talent, editing, software }: { talent: ServiceCardData[]; editing: ServiceCardData[]; software: ServiceCardData[] }) {
  return (
    <section aria-labelledby="pillars-title" className="py-24 sm:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="What we do"
            title={<span id="pillars-title">Podcast hosts first. Then we build and edit.</span>}
            lede="Providing podcast hosts is what we're known for. Our team also builds software and edits video, so you can get everything from one place."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 lg:grid-cols-12">
          {/* 01 · Main service */}
          <Reveal className="lg:col-span-7 lg:row-span-2">
            <article className="grain group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-accent/30 bg-bg-elevated p-8 transition-colors duration-500 hover:border-accent/60 sm:p-12">
              <div aria-hidden className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:scale-125" />
              <Mic
                aria-hidden
                className="absolute -right-6 -top-6 h-48 w-48 text-accent/[0.07] transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:-rotate-12 group-hover:scale-110"
              />

              <span className="relative inline-flex w-fit items-center gap-2 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-fg">
                01 · Our main service
              </span>
              <h3 className="relative mt-6 max-w-xl text-4xl font-semibold leading-[1.02] sm:text-5xl">
                We provide the host for your podcast.
              </h3>
              <p className="relative mt-4 max-w-lg text-lg text-fg-muted">
                Celebrities, creators and industry experts, matched to your show and audience.
              </p>

              <ol className="relative mt-10 grid gap-6 sm:grid-cols-3">
                {HOST_STEPS.map((s, i) => (
                  <Reveal as="li" key={s.title} delay={0.15 + i * 0.12} y={16}>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 font-display text-sm font-semibold text-accent">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="mt-4 font-semibold">{s.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-fg-muted">{s.body}</p>
                  </Reveal>
                ))}
              </ol>

              {talent.length > 0 && (
                <ul className="relative mt-10 flex flex-wrap gap-2">
                  {talent.slice(0, 4).map((s) => (
                    <li key={s.slug}>
                      <Link
                        href={`/services/${s.slug}`}
                        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-border px-3.5 text-sm transition-colors hover:border-accent/50 hover:text-accent"
                      >
                        <ServiceIcon name={s.icon} className="h-4 w-4 text-accent" />
                        {s.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <div className="relative mt-auto flex flex-wrap items-center gap-4 pt-10">
                <ButtonLink href="/talent" size="lg">
                  Find a podcast host <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </ButtonLink>
                <Link href="/contact" className="text-sm font-medium text-fg-muted underline-offset-4 hover:text-fg hover:underline">
                  Not sure who fits? Ask us
                </Link>
              </div>
            </article>
          </Reveal>

          {/* 02 · Software, 03 · Editing */}
          <SideCard
            rank="02"
            Icon={Code2}
            eyebrow="Software development"
            title="Websites and apps, built to scale."
            body="Web apps, mobile apps and e-commerce stores, with a fixed quote and a clear timeline."
            href="/services#software"
            cta="See software services"
            items={software}
            delay={0.1}
          />
          <SideCard
            rank="03"
            Icon={Clapperboard}
            eyebrow="Video editing"
            title="Edits that stop the scroll."
            body="Podcast episodes, clips, reels and YouTube videos, edited for retention and delivered fast."
            href="/editing"
            cta="Watch our edits"
            items={editing}
            delay={0.2}
          />
        </div>
      </Container>
    </section>
  );
}

function SideCard({
  rank,
  Icon,
  eyebrow,
  title,
  body,
  href,
  cta,
  items,
  delay,
}: {
  rank: string;
  Icon: LucideIcon;
  eyebrow: string;
  title: string;
  body: string;
  href: string;
  cta: string;
  items: ServiceCardData[];
  delay: number;
}) {
  return (
    <Reveal delay={delay} className="lg:col-span-5">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-border bg-bg-elevated p-7 transition-all duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.35)] sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 text-accent transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:-rotate-6 group-hover:scale-110">
            <Icon className="h-6 w-6" aria-hidden />
          </span>
          <span className="font-display text-sm font-semibold text-fg-muted">{rank}</span>
        </div>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
        <h3 className="mt-3 text-2xl font-semibold sm:text-3xl">{title}</h3>
        <p className="mt-3 text-fg-muted">{body}</p>

        {items.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2">
            {items.slice(0, 3).map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/services/${s.slug}`}
                  className="inline-flex min-h-9 items-center rounded-full border border-border px-3 text-sm text-fg-muted transition-colors hover:border-accent/50 hover:text-fg"
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <Link href={href} className="mt-auto inline-flex items-center gap-2 pt-7 font-medium text-accent">
          {cta}
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </article>
    </Reveal>
  );
}
