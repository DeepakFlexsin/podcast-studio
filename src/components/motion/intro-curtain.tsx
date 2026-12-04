"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useSettings } from "@/components/providers/settings-provider";
import { lockScroll } from "@/components/providers/smooth-scroll";

gsap.registerPlugin(useGSAP, SplitText);

/**
 * First-visit intro (once per session): a counter races to 100 while the
 * studio name flips in letter by letter, then the screen splits open like a
 * curtain onto the page. Only shown when the inline <head> script added the
 * `intro` class (JS on, motion allowed, not seen this session).
 */
export function IntroCurtain() {
  const { name } = useSettings();
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const html = document.documentElement;
      if (!html.classList.contains("intro")) return;
      // Smooth scroll starts after this effect, so lock on the next frame.
      const raf = requestAnimationFrame(() => lockScroll(true));
      const done = () => {
        lockScroll(false);
        html.classList.remove("intro");
        try {
          sessionStorage.setItem("intro-seen", "1");
        } catch {}
      };
      const split = SplitText.create("[data-ic-name]", { type: "chars", mask: "chars" });
      const counter = { v: 0 };
      const num = root.current!.querySelector<HTMLElement>("[data-ic-num]")!;
      gsap
        .timeline({ defaults: { ease: "expo.out" }, onComplete: done })
        .from(split.chars, { yPercent: 110, rotateX: -90, duration: 1, stagger: 0.04 }, 0.1)
        .to(counter, { v: 100, duration: 1.5, ease: "power3.inOut", onUpdate: () => (num.textContent = String(Math.round(counter.v)).padStart(3, "0")) }, 0)
        .to("[data-ic-bar]", { scaleX: 1, duration: 1.5, ease: "power3.inOut" }, 0)
        .to(split.chars, { yPercent: -110, duration: 0.6, stagger: 0.02, ease: "power3.in" }, 1.55)
        .to("[data-ic-meta]", { autoAlpha: 0, duration: 0.3 }, 1.55)
        .to("[data-ic-top]", { yPercent: -100, duration: 1, ease: "expo.inOut" }, 1.9)
        .to("[data-ic-bottom]", { yPercent: 100, duration: 1, ease: "expo.inOut" }, 1.9)
        .to("[data-ic-line]", { scaleX: 0, duration: 0.6, ease: "expo.in" }, 1.75);
      return () => {
        cancelAnimationFrame(raf);
        split.revert();
        if (html.classList.contains("intro")) done();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden className="intro-overlay pointer-events-none fixed inset-0 z-[150] text-white">
      <div data-ic-top className="absolute inset-x-0 top-0 h-1/2 bg-[#0a0a0c]" />
      <div data-ic-bottom className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0a0a0c]" />
      <div data-ic-line className="absolute inset-x-0 top-1/2 h-px bg-accent/70" />
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p data-ic-name className="font-display text-[clamp(2.5rem,9vw,8rem)] font-semibold leading-none tracking-tight [perspective:600px]">
          {name}
        </p>
      </div>
      <div data-ic-meta className="absolute inset-x-6 bottom-8 flex items-end justify-between sm:inset-x-10">
        <span className="text-xs uppercase tracking-[0.25em] text-white/50">Talent · Editing · Software</span>
        <span data-ic-num className="font-display text-6xl font-semibold tabular-nums text-accent sm:text-8xl">
          000
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
        <div data-ic-bar className="h-full origin-left scale-x-0 bg-accent" />
      </div>
    </div>
  );
}
