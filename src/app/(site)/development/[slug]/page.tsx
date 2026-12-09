import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { getPublishedWork, getWorkBySlug, slugParams } from "@/lib/data";
import { toList, toMetrics } from "@/lib/list";
import { categoryLabels, type Category } from "@/config/categories";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { CoverExpand } from "@/components/work/cover-expand";
import { ParallaxImage } from "@/components/work/parallax-image";
import { MediaImage } from "@/components/shared/media-image";

export async function generateStaticParams() {
  return slugParams("work");
}

export async function generateMetadata({ params }: PageProps<"/development/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const w = await getWorkBySlug(slug);
  if (!w) return { title: "Project not found" };
  return {
    title: `${w.title}: Case Study`,
    description: w.summary,
    alternates: { canonical: `/development/${w.slug}` },
    openGraph: { images: w.coverUrl ? [w.coverUrl] : undefined },
  };
}

export default async function WorkDetailPage({ params }: PageProps<"/development/[slug]">) {
  const { slug } = await params;
  const w = await getWorkBySlug(slug);
  if (!w) notFound();

  const all = await getPublishedWork();
  const idx = all.findIndex((x) => x.slug === w.slug);
  const next = all.length > 1 ? all[(idx + 1) % all.length] : null;
  const metrics = toMetrics(w.metrics);
  const tags = toList(w.tags);
  const gallery = toList(w.gallery);
  const story = [
    { label: "The challenge", body: w.problem },
    { label: "What we did", body: w.solution },
    { label: "The result", body: w.result },
  ].filter((s) => s.body);

  return (
    <article>
      <header className="relative overflow-x-clip pt-36 pb-14 sm:pt-44">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[60vh] opacity-50"
          style={{ background: `radial-gradient(50% 60% at 50% 0%, ${w.accent}55, transparent 70%)` }}
        />
        <Container>
          <Link href="/development#builds" className="mb-10 inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All projects
          </Link>
          <Reveal>
            <p className="text-sm font-medium" style={{ color: w.accent }}>
              {w.client}
            </p>
          </Reveal>
          <SplitHeading as="h1" onLoad wrapperClassName="max-w-5xl" className="mt-4 break-words text-[clamp(2.25rem,7vw,6.5rem)] font-semibold leading-[0.95]">
            {w.title}
          </SplitHeading>
          <Reveal delay={0.1}>
            <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-border pt-8 sm:grid-cols-4">
              <div>
                <dt className="text-xs uppercase tracking-[0.15em] text-fg-muted">Client</dt>
                <dd className="mt-2">{w.client}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.15em] text-fg-muted">Category</dt>
                <dd className="mt-2">{categoryLabels[w.category as Category] ?? w.category}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-[0.15em] text-fg-muted">Year</dt>
                <dd className="mt-2">{w.year}</dd>
              </div>
              {w.liveUrl && (
                <div>
                  <dt className="text-xs uppercase tracking-[0.15em] text-fg-muted">Live</dt>
                  <dd className="mt-2">
                    <a href={w.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-accent">
                      Visit site <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </Reveal>
        </Container>
      </header>

      <CoverExpand src={w.coverUrl} alt={w.title} label={w.client} accent={w.accent} />

      <Container className="py-16 sm:py-24">
        <Reveal>
          <p className="max-w-4xl text-xl leading-snug sm:text-4xl">{w.summary}</p>
        </Reveal>

        {metrics.length > 0 && (
          <dl className="mt-20 grid gap-4 sm:grid-cols-3">
            {metrics.map((m, i) => (
              <Reveal key={m.label} delay={i * 0.08} className="rounded-[var(--radius-card)] border border-border bg-bg-elevated p-8">
                <dd className="font-display text-4xl font-semibold sm:text-6xl" style={{ color: w.accent }}>
                  {m.value}
                </dd>
                <dt className="mt-3 text-fg-muted">{m.label}</dt>
              </Reveal>
            ))}
          </dl>
        )}

        <div className="mt-24 space-y-20">
          {story.map((s, i) => (
            <section key={s.label} className="grid gap-6 lg:grid-cols-12">
              <Reveal className="lg:col-span-4">
                <div className="lg:sticky lg:top-32">
                  <p className="font-mono text-sm text-fg-muted">{String(i + 1).padStart(2, "0")}</p>
                  <SplitHeading className="mt-2 text-3xl font-semibold">{s.label}</SplitHeading>
                </div>
              </Reveal>
              <Reveal delay={0.08} className="lg:col-span-8">
                <div className="space-y-4 text-lg leading-relaxed text-fg-muted sm:text-xl">
                  {s.body.split(/\n{2,}/).map((p, j) => (
                    <p key={j}>{p}</p>
                  ))}
                </div>
              </Reveal>
            </section>
          ))}
        </div>

        {tags.length > 0 && (
          <Reveal className="mt-20">
            <ul className="flex flex-wrap gap-2" aria-label="Services and technologies">
              {tags.map((t) => (
                <li key={t} className="rounded-full border border-border px-4 py-2 text-sm text-fg-muted">
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
        )}

        {gallery.length > 0 && (
          <div className="mt-24 grid gap-6 md:grid-cols-2">
            {gallery.map((src, i) => (
              <ParallaxImage
                key={src + i}
                src={src}
                alt={`${w.title}, image ${i + 1}`}
                accent={w.accent}
                className={i % 3 === 0 ? "aspect-[16/9] md:col-span-2" : "aspect-[4/5]"}
              />
            ))}
          </div>
        )}

        <Reveal className="mt-24 flex flex-wrap items-center gap-4">
          <ButtonLink href="/contact" size="lg">
            Start a project like this
          </ButtonLink>
          {w.liveUrl && (
            <ButtonLink href={w.liveUrl} size="lg" variant="secondary">
              View live <ExternalLink className="h-4 w-4" aria-hidden />
            </ButtonLink>
          )}
        </Reveal>
      </Container>

      {next && next.slug !== w.slug && (
        <Link href={`/development/${next.slug}`} className="group relative block overflow-hidden border-t border-border">
          <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-40">
            <MediaImage src={next.coverUrl} alt="" label={next.client} accent={next.accent} sizes="100vw" className="absolute inset-0" />
          </div>
          <Container className="relative py-24 sm:py-32">
            <p className="text-sm text-fg-muted">Next project</p>
            <p className="mt-4 flex items-center justify-between gap-6 text-[clamp(2.25rem,6vw,5.5rem)] font-semibold leading-none">
              <span className="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-4">{next.title}</span>
              <ArrowUpRight className="h-12 w-12 shrink-0 transition-transform duration-500 group-hover:rotate-45 sm:h-20 sm:w-20" aria-hidden />
            </p>
          </Container>
        </Link>
      )}
    </article>
  );
}
