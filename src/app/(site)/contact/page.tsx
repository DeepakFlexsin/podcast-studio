import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { telHref, waLink } from "@/lib/site-settings";
import { CinematicHero } from "@/components/shared/cinematic-hero";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { EnquiryForm } from "@/components/shared/enquiry-form";

export const metadata: Metadata = {
  title: "Contact Us: Book Talent or Start a Project",
  description: "Talk to us about celebrity brand promotions, video editing or a software project. We reply within 24 hours.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const s = await getSettings();
  const h = s.pageHeadings.contact ?? {};
  const wa = waLink(s, "Hi! I'd like to discuss a project.");
  const channels = [
    wa && { Icon: MessageCircle, label: "WhatsApp", value: "Fastest reply", href: wa },
    s.email && { Icon: Mail, label: "Email", value: s.email, href: `mailto:${s.email}` },
    s.phone && { Icon: Phone, label: "Phone", value: s.phone, href: telHref(s.phone) },
    s.address && { Icon: MapPin, label: "Office", value: s.address, href: undefined },
  ].filter((c) => !!c);
  return (
    <>
      <CinematicHero
        id="contact-title"
        short
        eyebrow={h.eyebrow || "Contact"}
        title={h.title || "Let's make something people remember."}
        lede={h.lede || "Booking a celebrity, launching a campaign or building an app? We'll come back with a plan and a quote within 24 hours."}
        hint="Move your cursor through the signal"
        outro={
          h.outro ? <>{h.outro}</> : (
            <>
              Say hello. <span className="text-accent">We&apos;re listening.</span>
            </>
          )
        }
        visual={{ kind: "morph", shapes: ["wave", "sphere"] }}
      >
        <ButtonLink href="#enquire" size="lg">
          Write to us
        </ButtonLink>
        {wa && (
          <ButtonLink href={wa} size="lg" variant="secondary" className="border-white/25 bg-white/10 text-white">
            <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp us
          </ButtonLink>
        )}
      </CinematicHero>

      <section id="enquire" aria-labelledby="enquire-title" className="scroll-mt-24 py-24 sm:py-32">
        <Container>
          <SectionHeading
            eyebrow="Start here"
            title={<span id="enquire-title">Tell us a little about it.</span>}
            lede="A few lines is plenty. The more you share, the sharper our first plan will be."
          />
        </Container>
        <Container className="mt-14 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <ul className="space-y-3">
              {channels.map(({ Icon, label, value, href }, i) => {
                const inner = (
                  <>
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-sm text-fg-muted">{label}</span>
                      <span className="block font-medium">{value}</span>
                    </span>
                  </>
                );
                return (
                  <Reveal as="li" key={label} delay={i * 0.06}>
                    {href ? (
                        <a
                          href={href}
                          {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="group flex items-center gap-4 rounded-[var(--radius-card)] border border-border bg-bg-elevated p-5 transition-colors hover:border-accent/60"
                        >
                          {inner}
                        </a>
                    ) : (
                      <div className="flex items-center gap-4 rounded-[var(--radius-card)] border border-border bg-bg-elevated p-5">{inner}</div>
                    )}
                  </Reveal>
                );
              })}
            </ul>
          </div>
          <Reveal delay={0.1} className="lg:col-span-8">
            <EnquiryForm type="general" />
          </Reveal>
        </Container>
      </section>
    </>
  );
}
