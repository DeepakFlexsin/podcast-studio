"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { Check, Link2, Share2 } from "lucide-react";
import { useEffect, useState } from "react";
import { FacebookIcon, LinkedinIcon, WhatsappIcon, XIcon } from "@/components/icons/social";
import type { TocItem } from "@/lib/blog";
import { cn } from "@/lib/utils";

/** Thin accent bar across the top that fills as you read. */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });
  const reduce = useReducedMotion();
  return <motion.div aria-hidden style={{ scaleX: reduce ? scrollYProgress : smooth }} className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-accent" />;
}

/** Table of contents; highlights the section currently on screen. */
export function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  if (items.length < 2) return null;
  return (
    <nav aria-label="On this page">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-fg-muted">On this page</p>
      <ol className="mt-4 space-y-1 border-l border-border">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "location" : undefined}
              className={cn(
                "relative -ml-px block border-l py-1.5 text-sm leading-snug transition-colors",
                i.level === 3 ? "pl-7" : "pl-4",
                active === i.id ? "border-accent font-medium text-fg" : "border-transparent text-fg-muted hover:text-fg",
              )}
            >
              {i.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Share to WhatsApp / X / Facebook / LinkedIn, native share sheet on phones, copy link. */
export function ShareButtons({ url, title, className }: { url: string; title: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection after hydration
    setCanShare(typeof navigator !== "undefined" && "share" in navigator);
  }, []);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { label: "WhatsApp", Icon: WhatsappIcon, href: `https://wa.me/?text=${t}%20${u}`, color: "#25D366" },
    { label: "X", Icon: XIcon, href: `https://x.com/intent/post?text=${t}&url=${u}`, color: "currentColor" },
    { label: "Facebook", Icon: FacebookIcon, href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, color: "#1877F2" },
    { label: "LinkedIn", Icon: LinkedinIcon, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, color: "#0A66C2" },
  ];
  const btn = "flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg-elevated text-fg-muted transition-all duration-300 hover:-translate-y-0.5 hover:border-fg/30 hover:text-fg";
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {canShare && (
        <button type="button" className={btn} aria-label="Share" onClick={() => navigator.share({ title, url }).catch(() => {})}>
          <Share2 className="h-4 w-4" aria-hidden />
        </button>
      )}
      {links.map(({ label, Icon, href, color }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Share on ${label}`}
          className={cn(btn, "hover:text-[var(--brand)]")}
          style={{ "--brand": color } as React.CSSProperties}
        >
          <Icon width={16} height={16} />
        </a>
      ))}
      <button
        type="button"
        className={btn}
        aria-label={copied ? "Link copied" : "Copy link"}
        onClick={() => {
          navigator.clipboard?.writeText(url).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          });
        }}
      >
        {copied ? <Check className="h-4 w-4 text-emerald-500" aria-hidden /> : <Link2 className="h-4 w-4" aria-hidden />}
      </button>
    </div>
  );
}
