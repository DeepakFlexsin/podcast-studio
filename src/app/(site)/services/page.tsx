import type { Metadata } from "next";
import { Boxes, Clock, Code2, Layers } from "lucide-react";
import { getPublishedServices } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { toList } from "@/lib/list";
import { categoryLabels, type Category } from "@/config/categories";
import { CinematicHero } from "@/components/shared/cinematic-hero";
import type { MorphShape } from "@/components/three/particle-morph-scene";
import { VelocityMarquee } from "@/components/motion/velocity-marquee";
import { StatsStrip, type Stat } from "@/components/shared/stats-strip";
import { ButtonLink } from "@/components/ui/button";
import { TechMarquee } from "@/components/services/tech-marquee";
import { ServiceDeck } from "@/components/services/service-deck";

export const metadata: Metadata = {
  title: "Services: Celebrity Brand Promotions & Software Development",
  description:
    "Celebrity and influencer brand promotions, event appearances, custom web and mobile apps, e-commerce, AI integrations and ongoing support, all from one team.",
  alternates: { canonical: "/services" },
};

/** Each craft becomes a particle sculpture in the hero: star = fame, player = editing, </> = code. */
const craftShape: Record<Category, MorphShape> = { talent: "star", content: "play", software: "code" };

const blurbs: Record<Category, string> = {
  talent: "The right famous face, the right deal, delivered without the back-and-forth.",
  software: "Senior engineers who ship fast, clean, scalable products, and stick around after launch.",
  content: "Reels, YouTube, ads and motion graphics, edited to stop the scroll and hold attention.",
};

export default async function ServicesPage() {
  const [services, { pageHeadings }] = await Promise.all([getPublishedServices(), getSettings()]);
  const h = pageHeadings.services ?? {};
  const groups = (Object.keys(categoryLabels) as Category[])
    .map((cat) => ({ cat, items: services.filter((s) => s.category === cat) }))
    .filter((g) => g.items.length);
  const stack = Array.from(new Set(services.filter((s) => s.category === "software").flatMap((s) => toList(s.tags))));

  const stats: Stat[] = [
    { Icon: Boxes, to: services.length, suffix: "+", label: "Services on offer" },
    { Icon: Layers, to: groups.length, label: "Crafts under one roof" },
    ...(stack.length ? [{ Icon: Code2, to: stack.length, suffix: "+", label: "Technologies in our stack" }] : []),
    { Icon: Clock, to: 24, suffix: "h", label: "Plan & quote turnaround" },
  ];

  return (
    <>
      <CinematicHero
        id="services-title"
        eyebrow={h.eyebrow || "Services"}
        title={h.title || "Fame for your brand. Edits that hit. Code that scales."}
        lede={h.lede || "Three crafts under one roof: celebrity and creator partnerships, video editing, and software that scales."}
        hint="Scroll to morph through our crafts"
        outro={
          h.outro ? <>{h.outro}</> : (
            <>
              Three crafts. <span className="text-accent">One team.</span>
            </>
          )
        }
        visual={{
          kind: "morph",
          shapes: groups.map(({ cat }) => craftShape[cat]),
          captions: groups.map(({ cat, items }) => ({
            title: categoryLabels[cat],
            caption: `${items.length} ${items.length === 1 ? "service" : "services"}`,
            href: `#${cat}`,
            accent: "#ff8a66",
          })),
        }}
      >
        {groups.map(({ cat }, i) =>
          i === 0 ? (
            <ButtonLink key={cat} href={`#${cat}`} size="lg">
              {categoryLabels[cat]}
            </ButtonLink>
          ) : (
            <ButtonLink key={cat} href={`#${cat}`} size="lg" variant="secondary" className="border-white/25 bg-white/10 text-white">
              {categoryLabels[cat]}
            </ButtonLink>
          ),
        )}
      </CinematicHero>

      <StatsStrip label="Services in numbers" stats={stats} />

      <VelocityMarquee label="Our crafts" top={["Celebrity deals", "Video editing", "Software"]} bottom={["Fame", "Edits", "Code", "Growth"]} />

      {groups.map(({ cat, items }, gi) => (
        <section key={cat} id={cat} aria-labelledby={`${cat}-title`} className="scroll-mt-24 border-t border-border py-20 lg:motion-safe:py-0">
          <ServiceDeck
            index={gi}
            title={categoryLabels[cat]}
            blurb={blurbs[cat]}
            titleId={`${cat}-title`}
            services={items.map((s) => ({
              id: s.id,
              slug: s.slug,
              title: s.title,
              summary: s.summary,
              icon: s.icon,
              startingPrice: s.startingPrice,
              priceNote: s.priceNote,
              features: toList(s.features),
              tags: toList(s.tags),
            }))}
          />
          {cat === "software" && stack.length > 0 && (
            <div className="mt-16">
              <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.2em] text-fg-muted">Our stack</p>
              <TechMarquee items={stack} />
            </div>
          )}
        </section>
      ))}
    </>
  );
}
