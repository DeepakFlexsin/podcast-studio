import type { Metadata } from "next";
import { Clock, Layers, Sparkles, Users } from "lucide-react";
import { getPublishedTalent } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { CinematicHero } from "@/components/shared/cinematic-hero";
import { VelocityMarquee } from "@/components/motion/velocity-marquee";
import { StatsStrip, compactStat, type Stat } from "@/components/shared/stats-strip";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { TalentRoster, type RosterTalent } from "@/components/talent/talent-roster";
import { TalentIntro } from "@/components/talent/talent-intro";
import { PLATFORM_KEYS, toChannels } from "@/components/talent/platforms";
import { toList } from "@/lib/list";
import { FaqSection } from "@/components/home/faq-section";

export const metadata: Metadata = {
  title: "Celebrity & Influencer Talent for Brand Promotions",
  description:
    "Book actors, athletes, musicians, comedians and creators for brand promotions, launches, events and collaborations. Every profile is listed with the talent's consent.",
  alternates: { canonical: "/talent" },
};

export default async function TalentPage() {
  const [talent, { pageHeadings }] = await Promise.all([getPublishedTalent(), getSettings()]);
  const h = pageHeadings.talent ?? {};
  const roster: RosterTalent[] = talent.map((t) => ({
    slug: t.slug,
    name: t.name,
    category: t.category,
    headline: t.headline,
    imageUrl: t.imageUrl,
    accent: t.accent,
    location: t.location,
    languages: t.languages,
    reach: t.reach,
    featured: t.featured,
    startingPrice: t.startingPrice,
    channels: toChannels(t),
    engagementRate: t.engagementRate,
    avgViews: t.avgViews,
    videoUrl: t.videoUrl,
    audience: t.audience,
    offerings: toList(t.offerings).slice(0, 6),
  }));
  const platformTotals = PLATFORM_KEYS.map((platform) => ({
    platform,
    followers: roster.reduce((n, t) => n + (t.channels.find((c) => c.platform === platform)?.followers ?? 0), 0),
  })).filter((p) => p.followers > 0);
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
      {ring.length >= 3 && (
        <TalentIntro
          faces={ring.slice(0, 7).map((t) => ({ key: t.slug, src: t.imageUrl, accent: t.accent }))}
          total={totalReach}
          platforms={platformTotals}
        />
      )}
      <CinematicHero
        id="talent-title"
        eyebrow={h.eyebrow || "Talent roster"}
        title={h.title || "Famous faces for your next big moment."}
        lede={h.lede || "Actors, athletes, musicians and creators, ready for brand promotions, launches, events and collaborations."}
        hint="Hover a face · click to meet them"
        outro={
          h.outro ? <>{h.outro}</> : (
            <>
              Your brand. <span className="text-accent">Their audience.</span>
            </>
          )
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

      <section id="roster" aria-labelledby="roster-title" className="scroll-mt-24 py-24 sm:py-32">
        <Container>
          <SectionHeading
            eyebrow="The full roster"
            title={<span id="roster-title">Every face, every platform, one list.</span>}
            lede="Compare audience size on Instagram, YouTube, Facebook and X, engagement, average views and rates side by side. Tap a row for details."
          />
          <div className="mt-10">
            <TalentRoster talent={roster} />
          </div>
        </Container>
      </section>

      <FaqSection page="talent" title="Booking talent, answered." />
    </>
  );
}
