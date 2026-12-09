"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import type { ZoomControls } from "@/components/three/code-zoom-scene";

gsap.registerPlugin(ScrambleTextPlugin);

const CodeZoomScene = dynamic(() => import("@/components/three/code-zoom-scene"), { ssr: false });

const STAGES = [
  { n: "01", cmd: "$ plan --idea", title: "Your idea, mapped.", body: "Features, screens and a fixed quote. In 24 hours." },
  { n: "02", cmd: "$ build --clean", title: "Clean code, every day.", body: "Typed, tested and reviewed. Live demo link every week." },
  { n: "03", cmd: "$ ship --prod", title: "Launched. Fast & secure.", body: "Deployed, monitored and ready to scale with you." },
];

/**
 * Pinned 3D section: scroll zooms the camera through a tunnel of code and
 * lands on a "Launched" screen. Captions scramble in like a terminal.
 * Reduced motion: a single static frame, no pinning.
 */
export function CodeZoom({ accent }: { accent?: string }) {
  const reduce = useReducedMotion();
  const outer = useRef<HTMLDivElement>(null);
  const controls = useRef<ZoomControls>({ progress: reduce ? 0.12 : 0, active: false });
  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] });
  const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const pct = useTransform(scrollYProgress, (v) => Math.round(v * 100));
  const [stage, setStage] = useState(0);
  const [percent, setPercent] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (reduce) return;
    controls.current.progress = v;
    setStage(v < 0.34 ? 0 : v < 0.7 ? 1 : 2);
  });
  useMotionValueEvent(pct, "change", setPercent);

  return (
    <section aria-labelledby="zoom-title" className="relative h-[320vh] motion-reduce:h-auto sm:h-[380vh]" ref={outer}>
      <div className="sticky top-0 h-[100svh] overflow-hidden motion-reduce:relative motion-reduce:h-[80svh]">
        <CodeZoomScene controls={controls} accent={accent} />

        {/* Vignette for legibility */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,color-mix(in_srgb,var(--bg)_85%,transparent)_100%)]" />

        {/* Fades behind the heading and caption so text stays readable over bright panels */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-bg via-bg/75 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[32%] bg-gradient-to-b from-bg/80 to-transparent" />
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5 pt-24 text-fg sm:p-10 sm:pt-28">
          <div className="flex items-start justify-between gap-4">
            <h2 id="zoom-title" className="max-w-[16ch] font-display text-2xl font-semibold leading-tight sm:text-4xl">
              Scroll to fly through <span className="text-accent">the code.</span>
            </h2>
            <div className="hidden rounded-xl border border-border bg-bg-elevated/70 px-3 py-2 font-mono text-xs text-fg-muted backdrop-blur sm:block" aria-hidden>
              build <span className="text-emerald-500">●</span> {percent}%
            </div>
          </div>

          <div className="max-w-xl">
            <Caption key={stage} stage={STAGES[stage]} reduce={!!reduce} />
            {/* Progress */}
            <div className="mt-6 flex items-center gap-3" aria-hidden>
              {STAGES.map((s, i) => (
                <span key={s.n} className={`font-mono text-xs transition-colors ${i <= stage ? "text-accent" : "text-fg-muted/60"}`}>
                  {s.n}
                </span>
              ))}
              <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-fg/15">
                <motion.span style={{ scaleX: bar }} className="absolute inset-0 origin-left rounded-full bg-accent" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Caption({ stage, reduce }: { stage: (typeof STAGES)[number]; reduce: boolean }) {
  const cmd = useRef<HTMLParagraphElement>(null);
  const title = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (reduce) return;
    const tl = gsap.timeline();
    tl.to(cmd.current, { duration: 0.6, scrambleText: { text: stage.cmd, chars: "01<>{}/$#", speed: 0.6 } }).to(
      title.current,
      { duration: 0.9, scrambleText: { text: stage.title, chars: "upperAndLowerCase", revealDelay: 0.2, speed: 0.5 } },
      "-=0.3",
    );
    return () => {
      tl.kill();
    };
  }, [stage, reduce]);

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      <p className="sr-only">
        Step {stage.n}: {stage.title}
      </p>
      <p ref={cmd} aria-hidden className="font-mono text-sm text-emerald-600 dark:text-emerald-400">
        {reduce ? stage.cmd : " "}
      </p>
      <p ref={title} aria-hidden className="mt-2 font-display text-3xl font-semibold leading-tight sm:text-5xl">
        {reduce ? stage.title : " "}
      </p>
      <p className="mt-3 text-base text-fg-muted sm:text-lg">{stage.body}</p>
      {stage.n === "03" && (
        <Link
          href="/contact"
          className="pointer-events-auto mt-5 inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 font-semibold text-accent-fg shadow-lg shadow-accent/30 transition-transform hover:-translate-y-0.5 active:scale-95"
        >
          Launch yours <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
    </motion.div>
  );
}
