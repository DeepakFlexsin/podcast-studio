"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { ArrowDown, Hand } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SceneControls } from "@/components/three/scene-controls";
import type { RingImage } from "@/components/three/image-ring-scene";
import type { MorphShape } from "@/components/three/particle-morph-scene";
import { introDelay } from "@/lib/intro";
import { Equalizer } from "@/components/motion/equalizer";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// three.js only downloads on devices that will render it.
const ImageRingScene = dynamic(() => import("@/components/three/image-ring-scene"), { ssr: false });
const ParticleMorphScene = dynamic(() => import("@/components/three/particle-morph-scene"), { ssr: false });
const PortraitTunnelScene = dynamic(() => import("@/components/three/portrait-tunnel-scene"), { ssr: false });
const LiquidGalleryScene = dynamic(() => import("@/components/three/liquid-gallery-scene"), { ssr: false });

type Linked = { key: string; src: string | null; accent: string; href?: string; name?: string; category?: string };
/** Label shown beside the scene for the item/stage currently on screen. */
type Caption = { title: string; caption?: string; href?: string; accent: string };

export type HeroVisual =
  | { kind: "ring"; items: (RingImage & { href?: string })[] }
  | { kind: "morph"; shapes: MorphShape[]; captions?: Caption[] }
  /** Fly-through tunnel of portraits (talent). */
  | { kind: "tunnel"; items: Linked[] }
  /** Full-screen covers that melt into each other on scroll (work). */
  | { kind: "liquid"; items: (Linked & { title: string; caption?: string })[] };

function canRender3D() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return false;
  if ((nav.deviceMemory ?? 8) < 4) return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** No-WebGL fallback for image rings: three columns of images drifting in opposite directions. */
function ImageWall({ items }: { items: RingImage[] }) {
  const imgs = items.filter((v) => v.src);
  if (!imgs.length) return <GlowOrb />;
  const cols = [0, 1, 2].map((c) => imgs.filter((_, i) => i % 3 === c).concat(imgs.filter((_, i) => i % 3 !== c)).slice(0, 5));
  return (
    <div aria-hidden className="absolute inset-0 grid grid-cols-3 gap-3 overflow-hidden px-3 opacity-60 [mask-image:linear-gradient(to_bottom,transparent,#000_20%,#000_75%,transparent)]">
      {cols.map((col, c) => (
        <div key={c} className={`flex flex-col gap-3 ${c % 2 ? "animate-[drift-down_40s_linear_infinite]" : "animate-[drift-up_40s_linear_infinite]"} motion-reduce:animate-none`}>
          {[...col, ...col].map((v, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={v.src!} alt="" className="w-full rounded-2xl object-cover" loading="lazy" />
          ))}
        </div>
      ))}
    </div>
  );
}

/** No-WebGL fallback for particle scenes: a slowly breathing gradient orb with orbit rings. */
function GlowOrb() {
  return (
    <div aria-hidden className="absolute inset-0 flex items-center justify-center">
      <div className="relative h-[min(70vw,560px)] w-[min(70vw,560px)]">
        <div className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle_at_35%_30%,#ff8a66,#ff5a36_35%,var(--accent-soft)_70%,transparent_72%)] opacity-70 blur-[2px] motion-safe:animate-[orb-breathe_6s_ease-in-out_infinite]" />
        <div className="absolute inset-0 rounded-full border border-fg/10 motion-safe:animate-[spin_28s_linear_infinite]" />
        <div className="absolute inset-[8%] rounded-full border border-dashed border-accent/30 motion-safe:animate-[spin_40s_linear_infinite_reverse]" />
      </div>
    </div>
  );
}

/**
 * The /editing hero recipe, reusable on every page: a pinned black stage with
 * a live 3D scene behind a headline whose characters flip up in 3D (GSAP
 * SplitText). Scrolling (ScrollTrigger scrub) drives the scene, scatters the
 * headline and brings in an outro line. Reduced motion: static, no pin.
 */
export function CinematicHero({
  id,
  eyebrow,
  title,
  lede,
  children,
  outro,
  visual,
  hint,
  short = false,
  onAir = false,
}: {
  /** Podcast styling: a talking equalizer replaces the eyebrow dot. */
  onAir?: boolean;
  id: string;
  eyebrow: string;
  title: string;
  lede?: string;
  children?: ReactNode;
  /** Line that rises in near the end of the scroll. */
  outro?: ReactNode;
  visual: HeroVisual;
  /** Interaction hint shown when 3D is live, e.g. "Drag to spin · click a face". */
  hint?: string;
  /** Shorter scroll (for pages where the content below matters most). */
  short?: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const controls = useRef<SceneControls>({ progress: 0, active: true });
  const [use3D, setUse3D] = useState(false);
  const router = useRouter();
  const ringCount = visual.kind === "morph" ? 0 : visual.items.length;
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    // Client-only capability check; runs once after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUse3D((visual.kind === "morph" || ringCount >= (visual.kind === "ring" ? 3 : 2)) && canRender3D());
  }, [visual.kind, ringCount]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const split = SplitText.create("[data-ch-title]", { type: "chars,words", mask: "words" });
        gsap.set("[data-hero-intro]", { autoAlpha: 1 });
        gsap
          .timeline({ defaults: { ease: "expo.out" }, delay: introDelay() })
          .from("[data-ch-eyebrow]", { y: 16, autoAlpha: 0, duration: 0.8 })
          .from(split.chars, { yPercent: 130, rotateX: -80, transformOrigin: "50% 100%", duration: 1.2, stagger: 0.018 }, "-=0.5")
          .from("[data-ch-fade]", { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, "-=0.9")
          .from("[data-ch-stage]", { autoAlpha: 0, scale: 1.08, duration: 2, ease: "power2.out" }, 0);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            onUpdate: (self) => (controls.current.progress = self.progress),
          },
        });
        tl.to(split.chars, { yPercent: -140, opacity: 0, duration: 0.2, stagger: { each: 0.002, from: "random" }, ease: "power2.in" }, 0)
          .to("[data-ch-fade], [data-ch-eyebrow]", { y: -40, autoAlpha: 0, duration: 0.2, ease: "power2.in" }, 0);
        if (root.current?.querySelector("[data-ch-outro]")) {
          tl.fromTo("[data-ch-outro]", { autoAlpha: 0, scale: 0.85 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: "power2.out" }, 0.7);
        }
        tl.to({}, { duration: 0.05 });
        return () => split.revert();
      });
      mm.add("(prefers-reduced-motion: reduce)", () => gsap.set("[data-hero-intro]", { autoAlpha: 1 }));
    },
    { scope: root },
  );

  const onSelect =
    visual.kind !== "morph"
      ? (i: number) => {
          const href = visual.items[i]?.href;
          if (href) router.push(href);
        }
      : undefined;

  const captions: Caption[] | undefined =
    visual.kind === "liquid" ? visual.items : visual.kind === "morph" ? visual.captions : undefined;
  const cap = use3D ? captions?.[activeIdx] : undefined;
  const capCount = String(captions?.length ?? 0).padStart(2, "0");
  const capIndex = String(activeIdx + 1).padStart(2, "0");

  return (
    <section
      ref={root}
      aria-labelledby={id}
      className={cn("relative bg-bg text-fg transition-colors duration-500 motion-reduce:h-auto", short ? "h-[150vh] md:h-[170vh]" : "h-[190vh] md:h-[230vh]")}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden motion-reduce:relative">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_60%,rgb(255_90_54/0.16),transparent_70%)] dark:bg-[radial-gradient(60%_50%_at_50%_60%,rgb(255_90_54/0.22),transparent_70%)]" />
        <div data-hero-intro data-ch-stage className="absolute inset-0">
          {visual.kind === "tunnel" ? (
            use3D ? (
              <PortraitTunnelScene items={visual.items} controls={controls} onSelect={onSelect} />
            ) : (
              <ImageWall items={visual.items.map((v) => ({ ...v, aspect: 3 / 4 }))} />
            )
          ) : visual.kind === "liquid" ? (
            use3D ? (
              <LiquidGalleryScene items={visual.items} controls={controls} onActive={setActiveIdx} />
            ) : (
              <ImageWall items={visual.items.map((v) => ({ ...v, aspect: 16 / 10 }))} />
            )
          ) : visual.kind === "ring" ? (
            use3D ? (
              <ImageRingScene items={visual.items} controls={controls} onSelect={onSelect} />
            ) : (
              <ImageWall items={visual.items} />
            )
          ) : use3D ? (
            <ParticleMorphScene
              shapes={visual.shapes}
              controls={controls}
              onStage={setActiveIdx}
              className="absolute inset-0 md:left-[30%]"
            />
          ) : (
            <GlowOrb />
          )}
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-bg via-bg/70 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-bg via-bg/70 to-transparent" />
        <div aria-hidden className="grain pointer-events-none absolute inset-0" />

        {/* Copy: a flex column, so headline and buttons can never overlap on short phones. */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-5 pb-8 pt-24 sm:px-8 sm:pb-12 sm:pt-32">
          <div className="mx-auto w-full max-w-7xl">
            <p data-hero-intro data-ch-eyebrow className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
              {onAir ? (
                <span className="inline-flex items-center gap-1.5 rounded-sm bg-red-500 px-1.5 py-0.5 text-[0.6rem] tracking-[0.2em] text-white shadow-[0_0_14px_rgb(239_68_68/0.6)]">
                  <Equalizer barClassName="bg-white" className="h-2" /> On air
                </span>
              ) : (
                <span aria-hidden className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
              )}{" "}
              {eyebrow}
            </p>
            <h1
              id={id}
              data-hero-intro
              data-ch-title
              className="mt-4 max-w-5xl font-display text-[clamp(2.15rem,7vw,7rem)] font-semibold leading-[0.95] tracking-tight [perspective:600px] [text-shadow:0_2px_30px_rgb(247_245_242/0.9)] dark:[text-shadow:0_4px_40px_rgb(0_0_0/0.7)] sm:mt-5 sm:leading-[0.92]"
            >
              {title}
            </h1>
          </div>

          <div className="pointer-events-auto mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-5 md:flex-row md:items-end md:gap-6">
            <div data-hero-intro data-ch-fade className="max-w-lg">
              {cap && (
                <p key={activeIdx} className="mb-4 inline-flex animate-[fade-up_0.6s_var(--ease-out-expo)_both] items-center gap-2 rounded-full border border-fg/15 bg-bg/60 px-3 py-1 text-xs backdrop-blur md:hidden">
                  <span className="font-mono text-fg-muted">{capIndex}</span>
                  <span className="font-medium">{cap.title}</span>
                </p>
              )}
              {lede && <p className="text-base text-fg-muted sm:text-lg">{lede}</p>}
              {children && (
                <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6 sm:gap-3 max-sm:[&_a]:h-12 max-sm:[&_a]:px-5 max-sm:[&_a]:text-sm">{children}</div>
              )}
            </div>
            <p data-hero-intro data-ch-fade className="hidden items-center gap-3 text-sm text-fg-muted sm:flex">
              {use3D && hint && (
                <span className="hidden items-center gap-2 lg:inline-flex">
                  <Hand className="h-4 w-4" aria-hidden /> {hint}
                </span>
              )}
              <span className="inline-flex items-center gap-2 motion-reduce:hidden">
                Scroll <ArrowDown className="h-4 w-4 animate-bounce" aria-hidden />
              </span>
            </p>
          </div>
        </div>

        {cap && (
          <a
            key={activeIdx}
            href={cap.href}
            className="absolute right-5 top-1/2 hidden -translate-y-1/2 animate-[caption-in_0.8s_var(--ease-out-expo)_both] text-right sm:right-8 md:block"
          >
            <span className="block font-mono text-xs text-fg-muted">
              {capIndex} / {capCount}
            </span>
            <span className="mt-2 block max-w-[18rem] font-display text-2xl font-semibold leading-tight">{cap.title}</span>
            {cap.caption && (
              <span className="mt-1 block max-w-[18rem] text-sm" style={{ color: cap.accent }}>
                {cap.caption}
              </span>
            )}
            <span className="mt-4 ml-auto block h-px w-24 bg-fg/30" />
          </a>
        )}

        {outro && (
          <p
            data-ch-outro
            className="invisible pointer-events-none absolute inset-x-0 top-[14%] px-5 text-center font-display text-[clamp(1.9rem,6vw,5.5rem)] font-semibold leading-none [text-shadow:0_2px_30px_rgb(247_245_242/0.9)] dark:[text-shadow:0_4px_40px_rgb(0_0_0/0.8)] motion-reduce:hidden"
          >
            {outro}
          </p>
        )}
      </div>
    </section>
  );
}
