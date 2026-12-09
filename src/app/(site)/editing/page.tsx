import type { Metadata } from "next";
import { Clock, Eye, Film, Wand2 } from "lucide-react";
import { getPublishedServices, getPublishedVideos } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { toVideoItem } from "@/lib/video-public";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { Counter } from "@/components/motion/counter";
import { ServiceCard } from "@/components/services/service-card";
import { TechMarquee } from "@/components/services/tech-marquee";
import { MaskHero } from "@/components/video/mask-hero";
import { VideoLightboxProvider } from "@/components/video/lightbox";
import { ReelsPinned } from "@/components/video/reels-pinned";
import { EditingHero } from "@/components/video/editing-hero";
import { EditGallery } from "@/components/video/edit-gallery";
import { CompareSlider } from "@/components/video/compare-slider";

export const metadata: Metadata = {
  title: "Video Editing: Reels, YouTube, Ads & Motion Graphics",
  description:
    "Scroll-stopping video editing for creators and brands: Instagram Reels, YouTube Shorts, long-form YouTube, ad films, podcast clips, motion graphics and colour grading.",
  alternates: { canonical: "/editing" },
};

export default async function EditingPage() {
  const [rows, services, { pageHeadings }] = await Promise.all([getPublishedVideos(), getPublishedServices(), getSettings()]);
  const h = pageHeadings.editing ?? {};
  const videos = rows.map(toVideoItem);
  const reel = videos.find((v) => v.format === "horizontal" && v.videoUrl) ?? videos.find((v) => v.videoUrl) ?? null;
  const vertical = videos.filter((v) => v.format === "vertical");
  const spotlight = videos.find((v) => v.beforeUrl && v.videoUrl) ?? null;
  const tools = Array.from(new Set(videos.flatMap((v) => v.tools)));
  const editingServices = services.filter((s) => s.category === "content");
  const totalViews = videos.reduce((n, v) => n + v.views, 0);

  const stats = [
    { Icon: Eye, to: Math.round(totalViews / 100_000) / 10, suffix: "M+", label: "Views on our edits", show: totalViews > 0 },
    { Icon: Film, to: videos.length, suffix: "+", label: "Edits in this showcase", show: true },
    { Icon: Clock, to: 48, suffix: "h", label: "Typical reel turnaround", show: true },
    { Icon: Wand2, to: tools.length, suffix: "", label: "Pro tools in our kit", show: tools.length > 0 },
  ].filter((s) => s.show);

  return (
    <VideoLightboxProvider>
      <EditingHero videos={videos} eyebrow={h.eyebrow} title={h.title} lede={h.lede} />

      <section aria-label="Editing in numbers" className="border-b border-border py-14">
        <Container>
          <dl className="grid grid-cols-2 gap-y-10 md:grid-cols-4">
            {stats.map(({ Icon, to, suffix, label }) => (
              <div key={label} className="flex flex-col-reverse items-center text-center">
                <dt className="mt-2 text-sm text-fg-muted">{label}</dt>
                <dd className="flex items-center gap-2 font-display text-4xl font-semibold sm:text-5xl">
                  <Icon className="h-6 w-6 text-accent" aria-hidden />
                  {Number.isInteger(to) ? <Counter to={to} suffix={suffix} /> : `${to}${suffix}`}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {reel && <MaskHero reel={reel} />}

      {vertical.length > 0 && (
        <section aria-label="Reels and Shorts" className="py-24 lg:py-0">
          <ReelsPinned
            videos={vertical}
            eyebrow="Reels & Shorts"
            title="Built for the first second."
            lede="Every reel is cut around a hook, captions that pop and a beat you can feel. Click any reel to watch with sound."
          />
        </section>
      )}

      {spotlight && spotlight.videoUrl && spotlight.beforeUrl && (
        <section aria-labelledby="compare-title" className="py-24 sm:py-32">
          <Container className="grid items-center gap-12 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <SectionHeading
                eyebrow="Before / after"
                title={<span id="compare-title">Drag to see what editing really does.</span>}
                lede="Left: the raw clip we received. Right: what we delivered. Colour, captions, pacing and polish."
              />
              <p className="mt-6 text-sm text-fg-muted">
                {spotlight.title}
                {spotlight.client && ` · ${spotlight.client}`}
              </p>
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-7">
              <CompareSlider
                after={spotlight.videoUrl}
                before={spotlight.beforeUrl}
                poster={spotlight.posterUrl}
                className={`mx-auto rounded-[var(--radius-card)] border border-border ${
                  spotlight.format === "vertical" ? "aspect-[9/16] max-h-[78vh] w-auto" : "aspect-video w-full"
                }`}
              />
            </Reveal>
          </Container>
        </section>
      )}

      <section id="edits" aria-labelledby="edits-title" className="scroll-mt-24 py-24 sm:py-32">
        <Container>
          <Reveal>
            <SectionHeading eyebrow="All edits" title={<span id="edits-title">Pick a format. Press play.</span>} />
          </Reveal>
          <div className="mt-10">
            {videos.length ? (
              <EditGallery videos={videos} />
            ) : (
              <p className="rounded-[var(--radius-card)] border border-dashed border-border p-12 text-center text-fg-muted">
                New edits are on the way. Check back soon.
              </p>
            )}
          </div>
        </Container>
      </section>

      {tools.length > 0 && (
        <section aria-label="Editing tools" className="py-12">
          <p className="mb-6 text-center text-xs font-semibold uppercase tracking-[0.2em] text-fg-muted">Cut, graded and animated in</p>
          <TechMarquee items={tools} />
        </section>
      )}

      {editingServices.length > 0 && (
        <section aria-labelledby="editing-services-title" className="py-24 sm:py-32">
          <Container>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <Reveal>
                <SectionHeading
                  eyebrow="Editing services"
                  title={<span id="editing-services-title">What we edit for you.</span>}
                />
              </Reveal>
              <Reveal delay={0.1}>
                <ButtonLink href="/contact" size="lg">
                  Send us your footage
                </ButtonLink>
              </Reveal>
            </div>
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {editingServices.map((s, i) => (
                <Reveal as="li" key={s.id} delay={(i % 3) * 0.06}>
                  <ServiceCard s={s} href="/contact" />
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </VideoLightboxProvider>
  );
}
