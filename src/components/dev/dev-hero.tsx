"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDown, ArrowRight, CheckCircle2, Rocket } from "lucide-react";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Magnetic } from "@/components/motion/magnetic";
import { MediaImage } from "@/components/shared/media-image";
import { introDelay } from "@/lib/intro";

gsap.registerPlugin(useGSAP, SplitText, ScrollTrigger);

export type HeroProject = { slug: string; title: string; client: string; coverUrl: string | null; accent: string; tags: string[]; host: string };

const PROMISES = ["Free scope call", "Fixed quote in 24h", "Weekly live demos"];

/**
 * Software development hero. Left: the promise + CTAs. Right: an editor that
 * "types" a build, deploys it, then shows one of our real shipped products,
 * cycling through them. Reduced motion: static code + first project.
 */
export function DevHero({ projects, eyebrow, title, lede }: { projects: HeroProject[]; eyebrow?: string; title?: string; lede?: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create("[data-dev-title]", { type: "lines", mask: "lines" });
        gsap.set("[data-dev-intro]", { autoAlpha: 1 });
        gsap
          .timeline({ defaults: { ease: "expo.out" }, delay: introDelay(0) })
          .from("[data-dev-badge]", { y: -16, autoAlpha: 0, duration: 0.8 })
          .from(split.lines, { yPercent: 110, duration: 1.2, stagger: 0.1 }, "-=0.5")
          .from("[data-dev-fade]", { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, "-=0.8")
          .from("[data-dev-window]", { y: 70, rotateX: 18, scale: 0.94, autoAlpha: 0, duration: 1.4, transformPerspective: 1200 }, 0.3);
        // Scroll-out: the code window zooms toward you while the copy drifts away.
        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.6 };
        gsap.to("[data-dev-zoom]", { scale: 1.18, rotateX: -8, yPercent: 8, ease: "none", transformPerspective: 1200, scrollTrigger: st });
        gsap.to("[data-dev-copy]", { yPercent: -18, autoAlpha: 0.15, ease: "none", scrollTrigger: st });

        return () => split.revert();
      });
      mm.add("(prefers-reduced-motion: reduce)", () => gsap.set("[data-dev-intro]", { autoAlpha: 1 }));
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-labelledby="dev-title" className="relative isolate overflow-hidden pt-24 pb-16 sm:pt-32 sm:pb-24 lg:min-h-[100svh] lg:pt-36">
      {/* Background: glow + faint code grid */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute -top-1/3 left-1/2 h-[80vh] w-[120vw] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] opacity-80" />
        <div className="absolute inset-0 bg-[linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:44px_44px] opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg to-transparent" />
      </div>

      <Container className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <div data-dev-copy className="min-w-0">
          <p
            data-dev-intro
            data-dev-badge
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-bg-elevated/70 px-3 py-1.5 text-xs font-medium text-fg-muted backdrop-blur sm:mb-7"
          >
            <span aria-hidden className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            {eyebrow || "Software development · Taking new projects"}
          </p>

          <h1 id="dev-title" data-dev-intro data-dev-title className="max-w-2xl text-[clamp(2.3rem,5vw,4.6rem)] font-semibold leading-[0.98]">
            {title || "We build the app. "}
            {!title && <span className="text-accent">You grow the business.</span>}
          </h1>

          <p data-dev-intro data-dev-fade className="mt-5 max-w-xl text-base leading-relaxed text-fg-muted sm:mt-6 sm:text-xl">
            {lede ||
              "Websites, web apps, mobile apps, marketplaces and AI tools, designed, built and launched by one senior team. You see progress every week."}
          </p>

          <div data-dev-intro data-dev-fade className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic>
              <ButtonLink href="/contact" size="lg">
                Get a free estimate
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </ButtonLink>
            </Magnetic>
            <Magnetic>
              <ButtonLink href="#builds" size="lg" variant="secondary">
                See what we&apos;ve built <ArrowDown className="h-4 w-4" aria-hidden />
              </ButtonLink>
            </Magnetic>
          </div>

          <ul data-dev-intro data-dev-fade className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {PROMISES.map((p) => (
              <li key={p} className="inline-flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden /> {p}
              </li>
            ))}
          </ul>
        </div>

        <div data-dev-intro data-dev-window className="min-w-0">
          <div data-dev-zoom className="will-change-transform">
            <BuildWindow projects={projects} />
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------- The animated editor → deploy → live product window ---------- */

const code = (name: string, stack: string[]) => [
  { t: "// ", c: "text-fg-muted", r: `${name}: built by our team` },
  { t: "const ", c: "text-violet-500", r: "app = createApp({" },
  { t: "  stack: ", c: "text-sky-500", r: `[${stack.slice(0, 3).map((s) => `"${s}"`).join(", ")}],` },
  { t: "  design: ", c: "text-sky-500", r: '"pixel-perfect",' },
  { t: "  speed: ", c: "text-sky-500", r: '"< 1s load",' },
  { t: "  scale: ", c: "text-sky-500", r: '"day one",' },
  { t: "});", c: "text-violet-500", r: "" },
  { t: "await ", c: "text-violet-500", r: "app.launch();" },
];

type Phase = "typing" | "deploying" | "live";

function BuildWindow({ projects }: { projects: HeroProject[] }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [step, setPhase] = useState<Phase>("typing");
  const phase: Phase = reduce ? "live" : step;
  const [shown, setShown] = useState(0);
  const p = projects[i % Math.max(projects.length, 1)];
  const lines = code(p?.client ?? "Your product", p?.tags.length ? p.tags : ["Next.js", "Node.js", "PostgreSQL"]);

  useEffect(() => {
    if (reduce) return;
    let t: ReturnType<typeof setTimeout>;
    if (phase === "typing") {
      t = shown < lines.length ? setTimeout(() => setShown((n) => n + 1), 260) : setTimeout(() => setPhase("deploying"), 300);
    } else if (phase === "deploying") {
      t = setTimeout(() => setPhase(projects.length ? "live" : "typing"), 1500);
    } else {
      t = setTimeout(() => {
        setI((n) => n + 1);
        setShown(0);
        setPhase("typing");
      }, 4200);
    }
    return () => clearTimeout(t);
  }, [phase, shown, lines.length, projects.length, reduce]);


  return (
    <div className="relative mx-auto w-full max-w-xl [perspective:1400px]">
      <div aria-hidden className="absolute -inset-6 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,var(--accent-soft),transparent)] blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-border bg-bg-elevated shadow-2xl shadow-black/10 sm:rounded-3xl">
        {/* Title bar */}
        <div className="flex items-center gap-2 border-b border-border px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="ml-3 min-w-0 flex-1 truncate rounded-md bg-bg px-3 py-1 font-mono text-[11px] text-fg-muted">
            {phase === "live" && p ? p.host : "~/projects/app.ts"}
          </span>
        </div>

        <div className="relative aspect-[16/10]">
          <AnimatePresence mode="wait" initial={false}>
            {phase !== "live" || !p ? (
              <motion.div
                key={`code-${i}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                className="absolute inset-0 flex flex-col p-4 font-mono text-[11px] leading-[1.9] sm:p-6 sm:text-[13px]"
                aria-hidden
              >
                {lines.map((l, n) => (
                  <div key={n} className={n < (reduce ? lines.length : shown) ? "truncate" : "invisible"}>
                    <span className="mr-3 inline-block w-4 text-right text-fg-muted/50 sm:mr-4">{n + 1}</span>
                    <span className={l.c}>{l.t}</span>
                    <span>{l.r}</span>
                    {n === shown - 1 && phase === "typing" && <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-pulse bg-accent" />}
                  </div>
                ))}
                <AnimatePresence>
                  {phase === "deploying" && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-auto flex items-center gap-2 rounded-xl border border-border bg-bg px-3 py-2.5 text-[11px] sm:text-xs"
                    >
                      <Rocket className="h-4 w-4 animate-bounce text-accent" />
                      <span className="flex-1">Deploying to production…</span>
                      <span className="relative h-1.5 w-20 overflow-hidden rounded-full bg-fg/10 sm:w-28">
                        <motion.span
                          className="absolute inset-y-0 left-0 bg-accent"
                          initial={{ width: "0%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 1.3, ease: "easeInOut" }}
                        />
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ) : (
              <motion.div
                key={`live-${p.slug}-${i}`}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                <Link href={`/development/${p.slug}`} className="group absolute inset-0 block" aria-label={`Case study: ${p.title}`}>
                  <MediaImage src={p.coverUrl} alt={p.title} accent={p.accent} label={p.client} sizes="(min-width: 1024px) 40vw, 100vw" className="absolute inset-0" imgClassName="transition-transform duration-700 group-hover:scale-105" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                  <motion.span
                    initial={{ y: -12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-white shadow-lg"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Live in production
                  </motion.span>
                  <motion.div initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="absolute inset-x-4 bottom-4 text-white">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">Shipped for {p.client}</p>
                    <p className="mt-1 line-clamp-2 text-base font-semibold leading-tight sm:text-lg">{p.title}</p>
                  </motion.div>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Floating chips */}
      <motion.div
        aria-hidden
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-4 right-4 hidden rounded-2xl border border-border bg-bg-elevated/90 px-3 py-2 text-xs font-semibold shadow-xl backdrop-blur sm:block"
      >
        ⚡ Fast & SEO-ready
      </motion.div>
      <motion.div
        aria-hidden
        animate={reduce ? undefined : { y: [0, 8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -bottom-4 right-3 rounded-2xl border border-border bg-bg-elevated/90 px-3 py-2 text-xs font-semibold shadow-xl backdrop-blur sm:-right-6"
      >
        🚀 {projects.length ? `${projects.length} products live` : "Ships weekly"}
      </motion.div>
    </div>
  );
}
