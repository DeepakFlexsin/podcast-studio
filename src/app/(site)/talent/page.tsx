import type { Metadata } from "next";
import { Clock, Layers, Sparkles, Users } from "lucide-react";
import { getPublishedTalent } from "@/lib/data";
import { CinematicHero } from "@/components/shared/cinematic-hero";
import { VelocityMarquee } from "@/components/motion/velocity-marquee";
import { StatsStrip, compactStat, type Stat } from "@/components/shared/stats-strip";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { HorizontalPinned } from "@/components/motion/horizontal-pinned";
import { TalentDirectory } from "@/components/talent/talent-directory";
import { TalentCard } from "@/components/talent/talent-card";

export const metadata: Metadata = {
  title: "Celebrity & Influencer Talent for Brand Promotions",
  description:
    "Book actors, athletes, musicians, comedians and creators for brand promotions, launches, events and collaborations. Every profile is listed with the talent's consent.",
  alternates: { canonical: "/talent" },
};

export default async function TalentPage() {
  const talent = await getPublishedTalent();
  const cards = talent.map(({ slug, name, category, headline, imageUrl, reach, accent }) => ({
    slug,
    name,
    category,
    headline,
    imageUrl,
    reach,
    accent,
  }));
  const featured = talent.filter((t) => t.featured);
  const ring = (featured.length >= 6 ? featured : talent).slice(0, 12);
  const totalReach = talent.reduce((n, t) => n + t.reach, 0);
  const categories = new Set(talent.map((t) => t.category)).size;

  const stats: Stat[] = [
    { Icon: Sparkles, to: talent.length, suffix: "+", label: "Profiles on the roster" },
    ...(totalReach > 0 ? [{ Icon: Users, ...compactStat(totalReach), label: "Combined audience" }] : []),
    ...(categories > 0 ? [{ Icon: Layers, to: categories, label: "Talent categories" }] : []),
    { Icon: Clock, to: 24, suffix: "h", label: "Availability & quote" },
  ];

  return (
    <>
      <CinematicHero
        id="talent-title"
        eyebrow="Talent roster"
        title="Famous faces for your next big moment."
        lede="Actors, athletes, musicians and creators, ready for brand promotions, launches, events and collaborations."
        hint="Hover a face · click to meet them"
        outro={
          <>
            Your brand. <span className="text-accent">Their audience.</span>
          </>
        }
        visual={{
          kind: "tunnel",
          items: ring.map((t) => ({ key: t.slug, src: t.imageUrl, accent: t.accent, href: `/talent/${t.slug}` })),
        }}
      >
        <ButtonLink href="#roster" size="lg">
          Browse the roster
        </ButtonLink>
        <ButtonLink href="/contact" size="lg" variant="secondary" className="border-white/25 bg-white/10 text-white">
          Not sure who fits? Ask us
        </ButtonLink>
      </CinematicHero>

      <StatsStrip label="Roster in numbers" stats={stats} />

      <VelocityMarquee label="Who we book" top={["Actors", "Athletes", "Musicians", "Creators"]} bottom={["Launches", "Events", "Campaigns", "Collabs"]} />

      {featured.length >= 3 && (
        <section aria-label="Featured talent" className="py-24 lg:py-0">
          <HorizontalPinned
            eyebrow="In the spotlight"
            title="Faces brands are booking now."
            lede="A few of the names our clients ask for most. Click any card for rates, reach and availability."
            action={
              <ButtonLink href="#roster" variant="secondary">
                See everyone
              </ButtonLink>
            }
            items={featured.slice(0, 10).map((t, i) => ({
              key: t.slug,
              node: <TalentCard t={cards.find((c) => c.slug === t.slug)!} priority={i < 2} />,
            }))}
          />
        </section>
      )}

      <section id="roster" aria-labelledby="roster-title" className="scroll-mt-24 py-24 sm:py-32">
        <Container>
          <SectionHeading
            eyebrow="The full roster"
            title={<span id="roster-title">Find the perfect fit.</span>}
            lede="Tell us your brief and we'll handle availability, rates and contracts."
          />
          <div className="mt-12">
            <TalentDirectory talent={cards} />
          </div>
        </Container>
      </section>
    </>
  );
}
