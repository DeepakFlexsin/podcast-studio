import { getPublishedServices, getPublishedTalent, getPublishedVideos, getPublishedWork } from "@/lib/data";
import { toVideoItem } from "@/lib/video-public";
import { toMetrics } from "@/lib/list";
import { Hero } from "@/components/home/hero";
import { Stats } from "@/components/home/stats";
import { TwoPillars } from "@/components/home/two-pillars";
import { FeaturedTalent } from "@/components/home/featured-talent";
import { FeaturedWork } from "@/components/home/featured-work";
import { EditingReels } from "@/components/home/editing-reels";
import { ProcessTimeline } from "@/components/home/process-timeline";
import { Testimonials } from "@/components/home/testimonials";
import { FaqSection } from "@/components/home/faq-section";
import { FinalCta } from "@/components/home/final-cta";

/**
 * Home: hook (hero) → proof in numbers → what we do → talent → work →
 * how it works → social proof → objections (FAQ) → CTA.
 * Talent, services, work and videos are managed in /admin.
 */
export default async function HomePage() {
  const [talent, services, works, videos] = await Promise.all([
    getPublishedTalent(),
    getPublishedServices(),
    getPublishedWork(),
    getPublishedVideos(),
  ]);
  const featuredReels = videos.filter((v) => v.format === "vertical").slice(0, 8).map(toVideoItem);

  const pick = (cat: string) => services.filter((s) => s.category === cat).sort((a, b) => Number(b.featured) - Number(a.featured));
  const featuredTalent = (talent.some((t) => t.featured) ? talent.filter((t) => t.featured) : talent).slice(0, 8);
  const featuredWork = (works.some((w) => w.featured) ? works.filter((w) => w.featured) : works).slice(0, 6);

  return (
    <>
      <Hero hosts={featuredTalent.slice(0, 5).map(({ slug, name, category, imageUrl, accent }) => ({ slug, name, category, imageUrl, accent }))} />
      <Stats />
      <FeaturedTalent
        talent={featuredTalent.map(({ slug, name, category, headline, imageUrl, reach, accent }) => ({
          slug,
          name,
          category,
          headline,
          imageUrl,
          reach,
          accent,
        }))}
      />
      <TwoPillars talent={pick("talent")} software={pick("software")} editing={pick("content")} />
      <FeaturedWork
        works={featuredWork.map((w) => ({
          slug: w.slug,
          title: w.title,
          client: w.client,
          category: w.category,
          year: w.year,
          summary: w.summary,
          coverUrl: w.coverUrl,
          accent: w.accent,
          metrics: toMetrics(w.metrics),
        }))}
      />
      <EditingReels videos={featuredReels} />
      <ProcessTimeline />
      <Testimonials />
      <FaqSection />
      <FinalCta />
    </>
  );
}
