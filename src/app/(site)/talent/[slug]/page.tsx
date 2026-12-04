import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Globe, Languages, MapPin, Users } from "lucide-react";
import { getTalentBySlug, slugParams } from "@/lib/data";
import { compactNumber, toList } from "@/lib/list";
import { formatINR } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { EnquiryForm } from "@/components/shared/enquiry-form";
import { InstagramIcon, YoutubeIcon } from "@/components/icons/social";
import { ProfilePortrait, StaggerIn, StaggerItem } from "@/components/talent/profile-hero";

export async function generateStaticParams() {
  return slugParams("talent");
}

export async function generateMetadata({ params }: PageProps<"/talent/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const t = await getTalentBySlug(slug);
  if (!t) return { title: "Talent not found" };
  return {
    title: `Book ${t.name} for Brand Promotions & Events`,
    description: `${t.headline}. Enquire about booking ${t.name} (${t.category}) for brand promotions, appearances and collaborations.`,
    alternates: { canonical: `/talent/${t.slug}` },
    openGraph: { images: t.imageUrl ? [t.imageUrl] : undefined },
  };
}

export default async function TalentProfilePage({ params }: PageProps<"/talent/[slug]">) {
  const { slug } = await params;
  const t = await getTalentBySlug(slug);
  if (!t) notFound();

  const offerings = toList(t.offerings);
  const socials = [
    t.instagram && { href: t.instagram, label: "Instagram", Icon: InstagramIcon },
    t.youtube && { href: t.youtube, label: "YouTube", Icon: YoutubeIcon },
    t.website && { href: t.website, label: "Website", Icon: Globe },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof Globe }[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: t.name,
    jobTitle: t.category,
    description: t.headline,
    image: t.imageUrl ? new URL(t.imageUrl, siteConfig.url).toString() : undefined,
    sameAs: socials.map((s) => s.href),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative pt-32 pb-20 sm:pt-40">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[70vh] opacity-40"
          style={{ background: `radial-gradient(60% 60% at 70% 20%, ${t.accent}55, transparent 70%)` }}
        />
        <Container>
          <Link href="/talent" className="mb-10 inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All talent
          </Link>
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <ProfilePortrait src={t.imageUrl} alt={`Portrait of ${t.name}`} label={t.name} accent={t.accent} />

            <StaggerIn>
              <StaggerItem>
                <span className="inline-flex rounded-full border border-border px-3 py-1 text-xs font-medium text-fg-muted">
                  {t.category}
                </span>
              </StaggerItem>
              <SplitHeading as="h1" onLoad className="mt-6 text-[clamp(3rem,7vw,6rem)] font-semibold leading-[0.92]">
                {t.name}
              </SplitHeading>
              <StaggerItem>
                <p className="mt-6 max-w-xl text-xl leading-relaxed text-fg-muted">{t.headline}</p>
              </StaggerItem>

              <StaggerItem>
                <dl className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {t.reach > 0 && (
                    <div className="rounded-2xl border border-border p-4">
                      <dt className="flex items-center gap-1.5 text-xs text-fg-muted">
                        <Users className="h-3.5 w-3.5" aria-hidden /> Reach
                      </dt>
                      <dd className="mt-1 font-display text-2xl font-semibold">{compactNumber(t.reach)}</dd>
                    </div>
                  )}
                  {t.location && (
                    <div className="rounded-2xl border border-border p-4">
                      <dt className="flex items-center gap-1.5 text-xs text-fg-muted">
                        <MapPin className="h-3.5 w-3.5" aria-hidden /> Based in
                      </dt>
                      <dd className="mt-1 font-display text-2xl font-semibold">{t.location}</dd>
                    </div>
                  )}
                  {t.startingPrice ? (
                    <div className="rounded-2xl border border-border p-4">
                      <dt className="text-xs text-fg-muted">Starting from</dt>
                      <dd className="mt-1 font-display text-2xl font-semibold">{formatINR(t.startingPrice)}</dd>
                    </div>
                  ) : null}
                </dl>
              </StaggerItem>

              <StaggerItem className="mt-10 flex flex-wrap items-center gap-3">
                <ButtonLink href="#book" size="lg">
                  Book {t.name.split(" ")[0]}
                </ButtonLink>
                {socials.map(({ href, label, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t.name} on ${label}`}
                    className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border text-fg-muted transition-colors hover:border-accent hover:text-accent"
                  >
                    <Icon width={18} height={18} />
                  </a>
                ))}
              </StaggerItem>
            </StaggerIn>
          </div>
        </Container>
      </section>

      <section className="py-20">
        <Container className="grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <h2 className="text-3xl font-semibold sm:text-4xl">About {t.name.split(" ")[0]}</h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-fg-muted">
              {t.bio.split(/\n{2,}/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {t.languages && (
              <p className="mt-8 inline-flex items-center gap-2 text-sm text-fg-muted">
                <Languages className="h-4 w-4" aria-hidden /> Speaks {t.languages}
              </p>
            )}
          </Reveal>
          {offerings.length > 0 && (
            <Reveal delay={0.1} className="lg:col-span-5">
              <h2 className="text-3xl font-semibold sm:text-4xl">Available for</h2>
              <ul className="mt-6 divide-y divide-border border-y border-border">
                {offerings.map((o, i) => (
                  <li key={o} className="group flex items-center justify-between py-4 text-lg">
                    <span className="transition-transform duration-300 group-hover:translate-x-2">{o}</span>
                    <span className="font-mono text-xs text-fg-muted">{String(i + 1).padStart(2, "0")}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </Container>
      </section>

      <section id="book" className="scroll-mt-28 py-20">
        <Container className="max-w-4xl">
          <Reveal>
            <h2 className="text-4xl font-semibold sm:text-5xl">
              Book <span className="text-accent">{t.name}</span>
            </h2>
            <p className="mt-4 text-lg text-fg-muted">
              Share your brief and dates. We&apos;ll confirm availability and a quote within 24 hours.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="mt-10">
            <EnquiryForm
              type="talent"
              talentId={t.id}
              offerings={offerings}
              subject={`Booking request: ${t.name}`}
              submitLabel="Request booking"
            />
          </Reveal>
        </Container>
      </section>
    </>
  );
}
