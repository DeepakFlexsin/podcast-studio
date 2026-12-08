import type { Metadata } from "next";
import { Briefcase, CalendarDays, Layers, Trophy } from "lucide-react";
import { getPublishedWork } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { toMetrics } from "@/lib/list";
import { CinematicHero } from "@/components/shared/cinematic-hero";
import { VelocityMarquee } from "@/components/motion/velocity-marquee";
import { StatsStrip, type Stat } from "@/components/shared/stats-strip";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { TextMaskReveal } from "@/components/motion/text-mask-reveal";
import { StackedShowcase } from "@/components/work/stacked-showcase";
import { WorkIndex } from "@/components/work/work-index";

export const metadata: Metadata = {
  title: "Our Work: Celebrity Campaigns & Software Case Studies",
  description: "Case studies from celebrity brand campaigns, event appearances, and the web and mobile products we've built.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const [works, { pageHeadings }] = await Promise.all([getPublishedWork(), getSettings()]);
  const h = pageHeadings.work ?? {};
  const featured = works.filter((w) => w.featured);
  const card = ({ slug, title, client, category, year, summary, coverUrl, accent }: (typeof works)[number]) => ({
    slug,
    title,
    client,
    category,
    year,
    summary,
    coverUrl,
    accent,
  });
  const ring = [...works.filter((w) => w.featured), ...works.filter((w) => !w.featured)];
  const maskCover = (featured[0] ?? works[0]) || null;
  const years = works.map((w) => w.year);
  const clients = new Set(works.map((w) => w.client)).size;
  const categories = new Set(works.map((w) => w.category)).size;

  const stats: Stat[] = [
    { Icon: Briefcase, to: works.length, suffix: "+", label: "Projects shipped" },
    { Icon: Trophy, to: clients, suffix: "+", label: "Brands we've worked with" },
    ...(categories > 1 ? [{ Icon: Layers, to: categories, label: "Disciplines" }] : []),
    ...(years.length ? [{ Icon: CalendarDays, to: Math.max(1, Math.max(...years) - Math.min(...years) + 1), suffix: "+ yrs", label: "Of launches" }] : []),
  ];

  return (
    <>
      <CinematicHero
        id="work-title"
        eyebrow={h.eyebrow || "Selected work"}
        title={h.title || "Campaigns people talked about. Products people use."}
        lede={h.lede || "From celebrity-led launches to apps handling thousands of orders a day."}
        hint="Scroll to melt through our projects"
        outro={
          h.outro ? <>{h.outro}</> : (
            <>
              Results, <span className="text-accent">not slides.</span>
            </>
          )
        }
        visual={{
          kind: "liquid",
          items: ring.map((w) => ({ key: w.slug, src: w.coverUrl, accent: w.accent, href: `/work/${w.slug}`, title: w.title, caption: w.client })),
        }}
      >
        <ButtonLink href="#all-work" size="lg">
          See all projects
        </ButtonLink>
        <ButtonLink href="/contact" size="lg" variant="secondary" className="border-white/25 bg-white/10 text-white">
          Start a project
        </ButtonLink>
      </CinematicHero>

      {works.length > 0 && <StatsStrip label="Our work in numbers" stats={stats} />}

      <VelocityMarquee label="What we deliver" top={["Campaigns", "Launches", "Apps", "Platforms"]} bottom={["Reach", "Revenue", "Retention", "Results"]} />

      {featured.length > 0 && (
        <section aria-labelledby="featured-title" className="pt-24 pb-24 sm:pt-32">
          <Container>
            <SectionHeading eyebrow="Case studies" title={<span id="featured-title">The ones we&apos;re proudest of.</span>} />
            <div className="mt-12">
              <StackedShowcase works={featured.map((w) => ({ ...card(w), metrics: toMetrics(w.metrics) }))} />
            </div>
          </Container>
        </section>
      )}

      {maskCover && (
        <TextMaskReveal
          titleId="work-mask-title"
          title="How we work"
          lines={["Big", "ideas"]}
          image={maskCover.coverUrl}
          accent={maskCover.accent}
          label={maskCover.client}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">How we work</p>
          <p className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-[1] sm:text-6xl">
            Every project starts with a brief and ends with numbers.
          </p>
          <p className="mt-5 max-w-xl text-lg text-white/75">
            We plan around the outcome you care about, ship in tight loops and report what actually moved.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/contact" size="lg">
              Tell us your goal
            </ButtonLink>
            <ButtonLink href="/services" size="lg" variant="secondary" className="border-white/25 bg-white/10 text-white">
              Explore services
            </ButtonLink>
          </div>
        </TextMaskReveal>
      )}

      <section id="all-work" aria-labelledby="all-work-title" className="scroll-mt-24 py-24 sm:py-32">
        <Container>
          <SectionHeading
            title={
              <span id="all-work-title">
                All projects <span className="align-top font-mono text-lg text-fg-muted">({works.length})</span>
              </span>
            }
          />
          <div className="mt-10">
            <WorkIndex works={works.map(card)} />
          </div>
        </Container>
      </section>
    </>
  );
}
