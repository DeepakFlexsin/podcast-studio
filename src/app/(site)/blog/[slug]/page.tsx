import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { getPostBySlug, getPublishedPosts, slugParams } from "@/lib/data";
import { getSettings } from "@/lib/settings";
import { extractToc, splitTags, wordCount } from "@/lib/blog";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { SplitHeading } from "@/components/motion/split-heading";
import { MediaImage } from "@/components/shared/media-image";
import { Markdown } from "@/components/blog/markdown";
import { PostCard, formatDate } from "@/components/blog/post-card";
import { ReadingProgress, ShareButtons, TableOfContents } from "@/components/blog/article-chrome";
import { AdSlot } from "@/components/ads/adsense";

export async function generateStaticParams() {
  return slugParams("blog");
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await getPostBySlug(slug);
  if (!p) return { title: "Article not found", robots: { index: false } };
  const title = p.seoTitle || p.title;
  const description = p.seoDescription || p.excerpt;
  const path = `/blog/${p.slug}`;
  const images = p.coverUrl ? [{ url: p.coverUrl, width: 1200, height: 630, alt: p.coverAlt || p.title }] : undefined;
  return {
    // `absolute` so long SEO titles aren't pushed past Google's limit by the "| Brand" suffix.
    title: title.length > 45 ? { absolute: title } : title,
    description,
    keywords: [p.focusKeyword, ...splitTags(p.tags)].filter(Boolean) as string[],
    authors: p.author ? [{ name: p.author }] : undefined,
    alternates: {
      canonical: p.canonicalUrl || path,
      languages: { en: path, "x-default": path },
    },
    robots: p.noindex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: {
      type: "article",
      url: path,
      title,
      description,
      publishedTime: p.publishedAt?.toISOString(),
      modifiedTime: p.updatedAt.toISOString(),
      authors: p.author ? [p.author] : undefined,
      section: p.category,
      tags: splitTags(p.tags),
      ...(images ? { images } : {}),
    },
    twitter: { card: "summary_large_image", title, description, ...(images ? { images: [images[0].url] } : {}) },
  };
}

export default async function ArticlePage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const p = await getPostBySlug(slug);
  if (!p) notFound();

  const [all, { name }] = await Promise.all([getPublishedPosts(), getSettings()]);
  const tags = splitTags(p.tags);
  const toc = extractToc(p.content);
  const url = `${siteConfig.url}/blog/${p.slug}`;
  const published = p.publishedAt?.toISOString() ?? p.createdAt.toISOString();

  // Related: same category first, then shared tags, then newest.
  const related = all
    .filter((o) => o.slug !== p.slug)
    .map((o) => ({ o, score: (o.category === p.category ? 3 : 0) + splitTags(o.tags).filter((t) => tags.includes(t)).length }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ o }) => ({ ...o, publishedAt: o.publishedAt?.toISOString() ?? null }));

  // Split the body after the 3rd paragraph block for an in-article ad (only if ads are on).
  const articleSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE;
  const blocks = p.content.split(/\n{2,}/);
  const cut = articleSlot && blocks.length > 8 ? 4 : 0;
  const [head, tail] = cut ? [blocks.slice(0, cut).join("\n\n"), blocks.slice(cut).join("\n\n")] : [p.content, ""];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      mainEntityOfPage: { "@type": "WebPage", "@id": url },
      headline: p.title.slice(0, 110),
      description: p.seoDescription || p.excerpt,
      image: p.coverUrl ? [p.coverUrl] : undefined,
      datePublished: published,
      dateModified: p.updatedAt.toISOString(),
      author: p.author ? { "@type": "Person", name: p.author } : { "@type": "Organization", name, url: siteConfig.url },
      publisher: { "@type": "Organization", name, url: siteConfig.url, logo: { "@type": "ImageObject", url: `${siteConfig.url}/opengraph-image` } },
      articleSection: p.category,
      keywords: [p.focusKeyword, ...tags].filter(Boolean).join(", "),
      wordCount: wordCount(p.content),
      inLanguage: "en",
      isAccessibleForFree: true,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.url },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${siteConfig.url}/blog` },
        { "@type": "ListItem", position: 3, name: p.title, item: url },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ReadingProgress />

      <article>
        <header className="relative overflow-hidden pt-32 pb-12 sm:pt-40">
          <div aria-hidden className="pointer-events-none absolute -top-40 right-[-10%] -z-10 h-[600px] w-[600px] rounded-full bg-accent/15 blur-[120px]" />
          <Container className="max-w-4xl">
            <nav aria-label="Breadcrumb" className="text-sm text-fg-muted">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/blog" className="inline-flex items-center gap-1.5 hover:text-fg">
                    <ArrowLeft className="h-4 w-4" aria-hidden /> Blog
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li className="font-medium text-accent">{p.category}</li>
              </ol>
            </nav>
            <SplitHeading
              as="h1"
              onLoad
              wrapperClassName="mt-6 max-w-none"
              className="font-display text-[clamp(2.1rem,5.5vw,4.25rem)] font-semibold leading-[1.02] tracking-tight"
              lede={p.excerpt}
            >
              {p.title}
            </SplitHeading>
            <Reveal delay={0.3} className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-muted">
                {p.author && <span className="font-medium text-fg">By {p.author}</span>}
                <time dateTime={published}>{formatDate(published)}</time>
                {p.updatedAt.getTime() - new Date(published).getTime() > 86_400_000 && (
                  <span>
                    Updated <time dateTime={p.updatedAt.toISOString()}>{formatDate(p.updatedAt.toISOString())}</time>
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-4 w-4" aria-hidden /> {p.readMinutes} min read
                </span>
              </p>
              <ShareButtons url={url} title={p.title} />
            </Reveal>
          </Container>
        </header>

        {p.coverUrl && (
          <Reveal y={40}>
            <Container className="max-w-6xl">
              <div className="relative aspect-[16/9] overflow-hidden rounded-[var(--radius-card)] border border-border">
                <MediaImage src={p.coverUrl} alt={p.coverAlt ?? ""} label={p.title} priority sizes="(min-width: 1152px) 1152px, 100vw" className="absolute inset-0" />
              </div>
            </Container>
          </Reveal>
        )}

        <Container className="grid max-w-6xl gap-12 py-16 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
          <div className="min-w-0 max-w-3xl">
            <Markdown>{head}</Markdown>
            {tail && (
              <>
                <AdSlot slot={articleSlot} format="fluid" className="my-10" />
                <Markdown className="mt-[1.25em]">{tail}</Markdown>
              </>
            )}

            {tags.length > 0 && (
              <ul aria-label="Tags" className="mt-12 flex flex-wrap gap-2">
                {tags.map((t) => (
                  <li key={t} className="rounded-full border border-border px-3 py-1 text-sm text-fg-muted">
                    #{t}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-10 flex flex-col gap-4 rounded-[var(--radius-card)] border border-border bg-bg-elevated p-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-semibold">Found this useful? Share it with someone who needs it.</p>
              <ShareButtons url={url} title={p.title} />
            </div>

            <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_DISPLAY} className="mt-10" />

            <div className="relative mt-12 overflow-hidden rounded-[var(--radius-card)] bg-black p-8 text-white sm:p-10">
              <div aria-hidden className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent/40 blur-[90px]" />
              <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-accent">Work with us</p>
              <p className="relative mt-3 max-w-lg font-display text-3xl font-semibold leading-tight">Put a famous face on your next campaign.</p>
              <div className="relative mt-6 flex flex-wrap gap-3">
                <ButtonLink href="/talent">Browse the roster</ButtonLink>
                <ButtonLink href="/contact" variant="secondary" className="border-white/25 bg-white/10 text-white">
                  Talk to us
                </ButtonLink>
              </div>
            </div>
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-10">
              <TableOfContents items={toc} />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-fg-muted">Share</p>
                <ShareButtons url={url} title={p.title} className="mt-4" />
              </div>
            </div>
          </aside>
        </Container>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="border-t border-border py-20 sm:py-28">
          <Container>
            <h2 id="related-title" className="font-display text-3xl font-semibold sm:text-4xl">
              Keep reading
            </h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r, i) => (
                <Reveal as="li" key={r.slug} delay={i * 0.08}>
                  <PostCard p={r} />
                </Reveal>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
