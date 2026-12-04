import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { getPublishedWork, getServiceBySlug, slugParams } from "@/lib/data";
import { toList } from "@/lib/list";
import { formatINR } from "@/lib/utils";
import { categoryLabels, type Category } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { getSettings } from "@/lib/settings";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { EnquiryForm } from "@/components/shared/enquiry-form";
import { ServiceIcon } from "@/components/shared/service-icon";
import { WorkCard } from "@/components/work/work-card";

export async function generateStaticParams() {
  return slugParams("services");
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = await getServiceBySlug(slug);
  if (!s) return { title: "Service not found" };
  return { title: s.title, description: s.summary, alternates: { canonical: `/services/${s.slug}` } };
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const s = await getServiceBySlug(slug);
  if (!s) notFound();

  const features = toList(s.features);
  const tags = toList(s.tags);
  const { name: orgName } = await getSettings();
  const related = (await getPublishedWork()).filter((w) => w.category === s.category).slice(0, 2);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    description: s.summary,
    provider: { "@type": "Organization", name: orgName, url: siteConfig.url },
    areaServed: "IN",
    ...(s.startingPrice
      ? { offers: { "@type": "Offer", priceCurrency: "INR", price: s.startingPrice, description: s.priceNote ?? undefined } }
      : {}),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden pt-36 pb-20 sm:pt-44">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 right-[-10%] -z-10 h-[600px] w-[600px] rounded-full bg-accent/15 blur-[120px]"
        />
        <Container>
          <Link href="/services" className="mb-10 inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All services
          </Link>
          <Reveal>
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-accent-fg">
              <ServiceIcon name={s.icon} className="h-7 w-7" />
            </span>
            <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              {categoryLabels[s.category as Category] ?? s.category}
            </p>
          </Reveal>
          <SplitHeading as="h1" onLoad wrapperClassName="max-w-4xl" className="mt-3 text-[clamp(2.75rem,6vw,5.5rem)] font-semibold leading-[0.95]">
            {s.title}
          </SplitHeading>
          <Reveal delay={0.2}>
            <p className="mt-6 max-w-2xl text-xl leading-relaxed text-fg-muted">{s.summary}</p>
          </Reveal>
          <Reveal delay={0.1} className="mt-10 flex flex-wrap items-center gap-6">
            <ButtonLink href="#enquire" size="lg">
              Get a quote
            </ButtonLink>
            {s.startingPrice ? (
              <p className="text-fg-muted">
                Starting at <span className="font-display text-2xl font-semibold text-fg">{formatINR(s.startingPrice)}</span>{" "}
                {s.priceNote}
              </p>
            ) : null}
          </Reveal>
        </Container>
      </section>

      <section className="py-16">
        <Container className="grid gap-16 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <SplitHeading className="text-3xl font-semibold">What you get</SplitHeading>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-fg-muted">
              {s.description.split(/\n{2,}/).map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {tags.length > 0 && (
              <ul className="mt-8 flex flex-wrap gap-2" aria-label="Technologies and skills">
                {tags.map((t) => (
                  <li key={t} className="rounded-full border border-border px-4 py-1.5 text-sm text-fg-muted">
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
          {features.length > 0 && (
            <div className="lg:col-span-5">
              <ul className="space-y-3">
                {features.map((f, i) => (
                  <Reveal as="li" key={f} delay={i * 0.06} className="flex items-start gap-4 rounded-2xl border border-border bg-bg-elevated p-5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                      <Check className="h-4 w-4" aria-hidden />
                    </span>
                    <span className="text-lg">{f}</span>
                  </Reveal>
                ))}
              </ul>
            </div>
          )}
        </Container>
      </section>

      {related.length > 0 && (
        <section className="py-16">
          <Container>
            <SplitHeading className="text-3xl font-semibold sm:text-4xl">Related work</SplitHeading>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {related.map((w, i) => (
                <Reveal key={w.id} delay={i * 0.08}>
                  <WorkCard w={w} />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      <section id="enquire" className="scroll-mt-28 py-20">
        <Container className="max-w-4xl">
          <Reveal>
            <h2 className="text-4xl font-semibold sm:text-5xl">
              Let&apos;s talk about <span className="text-accent">{s.title.toLowerCase()}</span>
            </h2>
            <p className="mt-4 text-lg text-fg-muted">Tell us what you need. You&apos;ll get a clear plan and quote within 24 hours.</p>
          </Reveal>
          <Reveal delay={0.1} className="mt-10">
            <EnquiryForm type="service" serviceId={s.id} subject={`Enquiry: ${s.title}`} submitLabel="Get my quote" />
          </Reveal>
        </Container>
      </section>
    </>
  );
}
