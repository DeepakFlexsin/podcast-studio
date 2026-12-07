"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { lockScroll } from "@/components/providers/smooth-scroll";
import { compactNumber } from "@/lib/list";
import { PLATFORMS, type PlatformKey } from "./platforms";

gsap.registerPlugin(useGSAP);

const SEEN = "talent-intro-seen";

/**
 * Talent page opener (once per session): a deck of portraits flies in and fans
 * out like a hand of cards while the combined audience counts up per platform,
 * then the cards scatter and the stage wipes up to reveal the hero.
 * Hidden without JS, with reduced motion, and on repeat visits (inline script
 * marks <html> before first paint so it never flashes).
 */
export function TalentIntro({
  faces,
  total,
  platforms,
}: {
  faces: { key: string; src: string | null; accent: string }[];
  total: number;
  platforms: { platform: PlatformKey; followers: number }[];
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const html = document.documentElement;
      let seen = false;
      try {
        seen = !!sessionStorage.getItem(SEEN);
      } catch {}
      if (seen || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        html.classList.add(SEEN);
        return;
      }
      // Lets the hero (via introDelay) hold its own entrance until we're done.
      html.classList.add("page-intro");
      const raf = requestAnimationFrame(() => lockScroll(true));
      const done = () => {
        lockScroll(false);
        html.classList.remove("page-intro");
        html.classList.add(SEEN);
        try {
          sessionStorage.setItem(SEEN, "1");
        } catch {}
      };

      const cards = gsap.utils.toArray<HTMLElement>("[data-ti-card]");
      const mid = (cards.length - 1) / 2;
      const spread = Math.min(window.innerWidth / 9, 120);
      const nums = gsap.utils.toArray<HTMLElement>("[data-ti-num]");
      const vals = nums.map(() => ({ v: 0 }));

      const tl = gsap.timeline({
        // Wait for the site-wide first-visit curtain to open, if it is playing.
        delay: html.classList.contains("intro") ? 1.9 : 0.05,
        defaults: { ease: "expo.out" },
        onComplete: done,
      });
      tl.from(cards, { y: "70vh", rotate: () => gsap.utils.random(-40, 40), scale: 0.5, autoAlpha: 0, duration: 0.9, stagger: 0.05 }, 0)
        .to(
          cards,
          {
            x: (i) => (i - mid) * spread,
            y: (i) => Math.abs(i - mid) * 14,
            rotate: (i) => (i - mid) * 7,
            duration: 0.8,
            ease: "back.out(1.6)",
          },
          0.55,
        )
        .from("[data-ti-title]", { yPercent: 110, duration: 0.9 }, 0.4)
        .from("[data-ti-fade]", { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.7);
      nums.forEach((el, i) => {
        const to = Number(el.dataset.tiNum);
        tl.to(vals[i], { v: to, duration: 1.2, ease: "power3.out", onUpdate: () => (el.textContent = compactNumber(vals[i].v)) }, 0.75);
      });
      tl.to(cards, { y: "-80vh", x: () => gsap.utils.random(-300, 300), rotate: () => gsap.utils.random(-60, 60), duration: 0.7, stagger: 0.03, ease: "power3.in" }, 2.0)
        .to("[data-ti-copy]", { y: -40, autoAlpha: 0, duration: 0.5, ease: "power3.in" }, 2.05)
        .to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: "expo.inOut" }, 2.3)
        .set(root.current, { display: "none" });

      const skip = () => tl.progress(1);
      const onKey = (e: KeyboardEvent) => {
        if (html.classList.contains("page-intro") && ["Escape", "Enter", " "].includes(e.key)) skip();
      };
      root.current?.addEventListener("click", skip);
      window.addEventListener("keydown", onKey);
      const el = root.current;
      return () => {
        // Don't mark as seen here: React (dev Strict Mode) unmounts/remounts once,
        // and a real unmount mid-intro should simply replay next time.
        cancelAnimationFrame(raf);
        el?.removeEventListener("click", skip);
        window.removeEventListener("keydown", onKey);
        tl.kill();
        lockScroll(false);
        html.classList.remove("page-intro");
      };
    },
    { scope: root },
  );

  return (
    <>
      <script
        // Runs before paint: skip the overlay on repeat visits / reduced motion.
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem('${SEEN}')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('${SEEN}')}catch(e){}`,
        }}
      />
      <div
        ref={root}
        aria-hidden
        className="talent-intro fixed inset-0 z-[140] cursor-pointer overflow-hidden bg-[#09090b] text-white [clip-path:inset(0%_0%_0%_0%)]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_55%,rgb(255_90_54/0.28),transparent_70%)]" />
        <div className="grain absolute inset-0" />

        <div className="absolute inset-x-0 top-[34%] flex -translate-y-1/2 justify-center">
          {faces.map((f, i) => (
            <div
              key={f.key}
              data-ti-card
              className="absolute h-[clamp(9rem,26vw,15rem)] w-[clamp(6.75rem,19.5vw,11.25rem)] overflow-hidden rounded-2xl border border-white/15 shadow-2xl shadow-black/60"
              style={{ background: f.accent, zIndex: i < faces.length / 2 ? i : faces.length - i }}
            >
              {f.src && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.src} alt="" className="h-full w-full object-cover" />
              )}
            </div>
          ))}
        </div>

        <div data-ti-copy className="absolute inset-x-0 bottom-[9%] flex flex-col items-center px-5 text-center">
          <p data-ti-fade className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            The talent roster
          </p>
          <p className="mt-3 overflow-hidden pb-[0.08em] font-display text-[clamp(2.25rem,7vw,5.5rem)] font-semibold leading-none tracking-tight">
            <span data-ti-title className="block">
              <span data-ti-num={total} className="tabular-nums">
                0
              </span>
              + fans
            </span>
          </p>
          <ul className="mt-5 flex flex-wrap justify-center gap-2">
            {platforms.map(({ platform, followers }) => {
              const { Icon, color, label } = PLATFORMS[platform];
              return (
                <li key={platform} data-ti-fade className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm backdrop-blur">
                  <Icon width={15} height={15} style={{ color }} />
                  <span data-ti-num={followers} className="font-semibold tabular-nums">
                    0
                  </span>
                  <span className="text-white/60">{label}</span>
                </li>
              );
            })}
          </ul>
          <p data-ti-fade className="mt-6 text-xs text-white/60">
            Tap or press Esc to skip
          </p>
        </div>
      </div>
    </>
  );
}
