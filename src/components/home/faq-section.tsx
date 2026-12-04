import { faqs } from "@/content/home";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { getSettings } from "@/lib/settings";
import { waLink } from "@/lib/site-settings";
import { FaqList } from "./faq";

/** FAQ + FAQPage structured data (eligible for rich results). */
export async function FaqSection() {
  const wa = waLink(await getSettings(), "Hi! I have a question.");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <section aria-labelledby="faq-title" className="py-24 sm:py-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Container className="grid gap-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <SectionHeading eyebrow="FAQ" title={<span id="faq-title">Questions, answered.</span>} />
          <p className="mt-5 text-fg-muted">
            Didn&apos;t find yours? {wa ? "Message us on WhatsApp. We usually reply within the hour." : "Send us a message and we'll reply quickly."}
          </p>
          <ButtonLink href={wa ?? "/contact"} variant="secondary" className="mt-6">
            {wa ? "Ask on WhatsApp" : "Ask a question"}
          </ButtonLink>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-8">
          <FaqList />
        </Reveal>
      </Container>
    </section>
  );
}
