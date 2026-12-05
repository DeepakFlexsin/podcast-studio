import Link from "next/link";
import { ArrowUpRight, Clapperboard, Code2, Star } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { ServiceIcon } from "@/components/shared/service-icon";
import type { ServiceCardData } from "@/components/services/service-card";

/** The three crafts: talent & brand, video editing, software. Services come from /admin. */
export function TwoPillars({ talent, editing, software }: { talent: ServiceCardData[]; editing: ServiceCardData[]; software: ServiceCardData[] }) {
  const pillars = [
    {
      key: "talent",
      Icon: Star,
      eyebrow: "Talent & brand",
      title: "Put a famous face on it.",
      body: "Celebrities, athletes, musicians and creators for your brand campaigns, product launches, events and ambassador deals. We handle the contract, shoot and delivery.",
      href: "/talent",
      cta: "Browse talent",
      items: talent,
    },
    {
      key: "software",
      Icon: Code2,
      eyebrow: "Software development",
      title: "Build it to scale.",
      body: "Websites, web apps, mobile apps and e-commerce stores — designed beautifully and built to last. Fixed quote, clear timeline, no surprises.",
      href: "/services#software",
      cta: "See software services",
      items: software,
    },
    {
      key: "editing",
      Icon: Clapperboard,
      eyebrow: "Video editing",
      title: "Make them stop scrolling.",
      body: "Reels, YouTube videos, ads and podcast clips — edited for maximum retention and delivered fast. Raw footage in, polished content out.",
      href: "/editing",
      cta: "Watch our edits",
      items: editing,
    },
  ];

  return (
    <section aria-labelledby="pillars-title" className="py-24 sm:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="What we do"
            title={<span id="pillars-title">Three things we do — and do well.</span>}
            lede="Book a celebrity. Get your videos edited. Build your app or website. All from one team, so nothing falls through the cracks."
          />
        </Reveal>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {pillars.map(({ key, Icon, eyebrow, title, body, href, cta, items }, i) => (
            <Reveal key={key} delay={i * 0.1}>
              <div className="grain group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-border bg-bg-elevated p-8 sm:p-10">
                <Icon
                  aria-hidden
                  className="absolute -right-12 -top-12 h-64 w-64 text-accent/[0.06] transition-transform duration-[1.2s] ease-[var(--ease-out-expo)] group-hover:rotate-12 group-hover:scale-110"
                />
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
                <h3 className="mt-4 text-4xl font-semibold">{title}</h3>
                <p className="mt-4 max-w-md text-lg text-fg-muted">{body}</p>

                <ul className="mt-10 flex-1 divide-y divide-border border-y border-border">
                  {items.slice(0, 4).map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`} className="group/row flex items-center gap-4 py-4">
                        <ServiceIcon name={s.icon} className="h-5 w-5 text-accent" />
                        <span className="flex-1 text-lg transition-transform duration-300 group-hover/row:translate-x-2">{s.title}</span>
                        <ArrowUpRight className="h-4 w-4 text-fg-muted opacity-0 transition-opacity group-hover/row:opacity-100" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>

                <Link href={href} className="mt-8 inline-flex items-center gap-2 font-medium text-accent">
                  {cta} <ArrowUpRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
