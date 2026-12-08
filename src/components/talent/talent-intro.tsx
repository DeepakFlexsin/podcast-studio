"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Mic } from "lucide-react";
import { lockScroll } from "@/components/providers/smooth-scroll";
import { compactNumber } from "@/lib/list";
import { PLATFORMS, type PlatformKey } from "./platforms";

gsap.registerPlugin(useGSAP);

const SEEN = "talent-intro-seen";
const BARS = 64;

/**
 * Talent page opener (once per session), staged like a live podcast:
 * the ON AIR sign flickers on, the REC timecode starts, guests pop out of the
 * mic and orbit it, each one "speaks" in turn (ring pulse + name caption) over
 * a live voice waveform while the audience counts up. Then guests are pulled
 * back into the mic, the waveform flattens to a line and the stage closes onto it.
 * Hidden without JS, with reduced motion, and on repeat visits (inline script
 * marks <html> before first paint so it never flashes).
 */
export function TalentIntro({
  faces,
  total,
  platforms,
}: {
  faces: { key: string; name: string; src: string | null; accent: string }[];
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

      const q = gsap.utils.selector(root);
      const guests = q("[data-ti-guest]") as HTMLElement[];
      const rings = q("[data-ti-ring]") as HTMLElement[];
      const bars = q("[data-ti-bar]") as HTMLElement[];
      const nums = q("[data-ti-num]") as HTMLElement[];
      const caption = q("[data-ti-speaker]")[0] as HTMLElement | undefined;
      const clock = q("[data-ti-clock]")[0] as HTMLElement | undefined;
      const vals = nums.map(() => ({ v: 0 }));

      // Guests sit on an ellipse around the mic; `orbit.a` slowly turns it.
      const n = guests.length;
      const rx = Math.min(window.innerWidth * 0.36, 420);
      const ry = Math.min(window.innerHeight * 0.2, 190);
      const orbit = { a: -Math.PI / 2, r: 0 };
      const place = () =>
        guests.forEach((g, i) => {
          const ang = orbit.a + (i / n) * Math.PI * 2;
          const z = Math.sin(ang); // -1 back … 1 front
          gsap.set(g, {
            x: Math.cos(ang) * rx * orbit.r,
            y: z * ry * orbit.r,
            zIndex: Math.round(z * 10) + 20,
            // Depth: guests at the back are smaller and dimmer.
            scale: 0.78 + (z + 1) * 0.14,
            filter: `brightness(${0.75 + (z + 1) * 0.125})`,
          });
        });
      place();
      gsap.set("[data-ti-onair]", { opacity: 0 });
      gsap.set(bars, { scaleY: 0.15 });

      // Voice waveform: each bar keeps jumping to a new random height (speech-like).
      const voice = gsap.to(bars, {
        scaleY: () => gsap.utils.random(0.12, 1),
        duration: 0.16,
        ease: "sine.inOut",
        stagger: { each: 0.012, from: "center", repeat: -1, yoyo: true, repeatRefresh: true },
        paused: true,
      });

      const start = performance.now();
      const tickClock = () => {
        if (!clock) return;
        const s = (performance.now() - start) / 1000;
        clock.textContent = `00:00:${String(Math.floor(s)).padStart(2, "0")}:${String(Math.floor((s % 1) * 30)).padStart(2, "0")}`;
      };
      gsap.ticker.add(tickClock);

      const tl = gsap.timeline({
        // Wait for the site-wide first-visit curtain to open, if it is playing.
        delay: html.classList.contains("intro") ? 1.9 : 0.05,
        defaults: { ease: "expo.out" },
        onComplete: () => {
          gsap.ticker.remove(tickClock);
          voice.kill();
          done();
        },
      });

      // 1. Studio wakes up: ON AIR sign flickers on, REC + episode labels slide in.
      tl.to("[data-ti-onair]", { keyframes: { opacity: [0, 1, 0.15, 0.9, 0.35, 1] }, duration: 0.75, ease: "none" }, 0)
        .from("[data-ti-top]", { y: -16, autoAlpha: 0, duration: 0.7, stagger: 0.08 }, 0.1)
        // 2. Mic pops in, waveform rises from the centre and starts "talking".
        .from("[data-ti-mic]", { scale: 0, rotate: -30, duration: 0.9, ease: "back.out(2)" }, 0.15)
        .from(bars, { scaleY: 0, duration: 0.6, stagger: { each: 0.006, from: "center" } }, 0.25)
        .add(() => voice.play(), 0.7)
        // 3. Guests fly out of the mic into orbit, which keeps slowly turning.
        .from(guests, { autoAlpha: 0, duration: 0.5, stagger: 0.06 }, 0.4)
        .to(orbit, { r: 1, duration: 1.1, ease: "back.out(1.4)", onUpdate: place }, 0.4)
        .to(orbit, { a: -Math.PI / 2 + 0.9, duration: 3, ease: "sine.inOut", onUpdate: place }, 0.4)
        // 4. Headline + listener counts.
        .from("[data-ti-title]", { yPercent: 110, duration: 0.9 }, 0.6)
        .from("[data-ti-fade]", { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.07 }, 0.8);

      nums.forEach((el, i) => {
        const to = Number(el.dataset.tiNum);
        tl.to(vals[i], { v: to, duration: 1.4, ease: "power3.out", onUpdate: () => (el.textContent = compactNumber(vals[i].v)) }, 0.85);
      });

      // 5. Each guest takes the mic in turn: their ring pulses and the caption shows their name.
      const turn = Math.min(0.42, 2 / Math.max(n, 1));
      guests.forEach((g, i) => {
        const at = 1.0 + i * turn;
        tl.call(() => caption && (caption.textContent = g.dataset.name ?? ""), [], at)
          .fromTo(rings[i], { scale: 1, autoAlpha: 0.9 }, { scale: 1.6, autoAlpha: 0, duration: 0.7, ease: "power2.out" }, at)
          .to(g.firstElementChild, { scale: 1.12, duration: 0.2, yoyo: true, repeat: 1, ease: "power2.out" }, at);
      });
      tl.from("[data-ti-speaker-chip]", { autoAlpha: 0, y: 8, duration: 0.4 }, 0.95);

      // 6. Wrap: guests are pulled into the mic, the voice flattens to a line, stage closes onto it.
      const out = 3.0;
      tl.to(orbit, { r: 0, duration: 0.55, ease: "power3.in", onUpdate: place }, out)
        .to(guests, { autoAlpha: 0, duration: 0.45, stagger: 0.02, ease: "power2.in" }, out + 0.05)
        .add(() => voice.pause(), out + 0.2)
        .to(bars, { scaleY: 0.04, duration: 0.35, ease: "power2.in" }, out + 0.2)
        .to("[data-ti-mic]", { scale: 0, duration: 0.4, ease: "back.in(2)" }, out + 0.25)
        .to("[data-ti-copy], [data-ti-top], [data-ti-onair]", { y: -24, autoAlpha: 0, duration: 0.4, ease: "power3.in" }, out)
        .to(root.current, { clipPath: "inset(50% 0% 50% 0%)", duration: 0.7, ease: "expo.inOut" }, out + 0.45)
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
        gsap.ticker.remove(tickClock);
        el?.removeEventListener("click", skip);
        window.removeEventListener("keydown", onKey);
        voice.kill();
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
        className="talent-intro fixed inset-0 z-[140] cursor-pointer overflow-hidden bg-bg text-fg [clip-path:inset(0%_0%_0%_0%)]"
      >
        {/* Studio light + acoustic-foam grid. */}
        <div className="absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_45%,rgb(255_90_54/0.16),transparent_70%)] dark:bg-[radial-gradient(55%_45%_at_50%_45%,rgb(255_90_54/0.26),transparent_70%)]" />
        <div className="absolute inset-0 opacity-[0.06] [background-image:radial-gradient(var(--fg)_1px,transparent_1.5px)] [background-size:22px_22px] [mask-image:radial-gradient(70%_60%_at_50%_45%,#000,transparent)]" />
        <div className="grain absolute inset-0" />

        {/* Top bar: REC timecode · ON AIR sign · episode label. */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-6 text-xs font-semibold uppercase tracking-[0.2em] sm:px-10 sm:pt-8">
          <span data-ti-top className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-red-500 shadow-[0_0_12px_rgb(239_68_68/0.9)]" />
            Rec <span data-ti-clock className="font-mono tracking-normal text-fg-muted tabular-nums">00:00:00:00</span>
          </span>
          <span
            data-ti-onair
            className="rounded-md border-2 border-red-500 bg-red-500 px-3 py-1 font-display text-sm tracking-[0.25em] text-white shadow-[0_0_24px_rgb(239_68_68/0.7),inset_0_0_8px_rgb(255_255_255/0.35)] sm:text-base"
          >
            On air
          </span>
          <span data-ti-top className="hidden text-fg-muted sm:inline">
            Ep. 01 · The roster
          </span>
        </div>

        {/* Stage: guests orbit the mic over the waveform. */}
        <div className="absolute inset-x-0 top-[42%] -translate-y-1/2">
          <div className="absolute inset-x-0 top-1/2 flex h-28 -translate-y-1/2 items-center justify-center gap-[3px] px-4 sm:h-36 sm:gap-1 [mask-image:linear-gradient(to_right,transparent,#000_18%,#000_82%,transparent)]">
            {Array.from({ length: BARS }, (_, i) => (
              <span key={i} data-ti-bar className="h-full w-[3px] origin-center rounded-full bg-gradient-to-t from-accent/40 via-accent to-accent/40 sm:w-1" />
            ))}
          </div>

          <div className="relative flex items-center justify-center">
            {faces.map((f) => (
              <div key={f.key} data-ti-guest data-name={f.name} className="absolute">
                <div className="relative h-[clamp(3.75rem,11vw,6.5rem)] w-[clamp(3.75rem,11vw,6.5rem)]">
                  <span data-ti-ring className="absolute -inset-1.5 rounded-full border-2 border-accent opacity-0" />
                  <div
                    className="h-full w-full overflow-hidden rounded-full border-2 border-bg shadow-xl shadow-black/25 ring-1 ring-fg/15 dark:shadow-black/60"
                    style={{ background: f.accent }}
                  >
                    {f.src && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={f.src} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                </div>
              </div>
            ))}

            <div data-ti-mic className="relative z-[25] flex h-20 w-20 items-center justify-center rounded-full bg-accent text-accent-fg shadow-[0_0_60px_rgb(255_90_54/0.55)] sm:h-24 sm:w-24">
              <span className="absolute inset-0 animate-ping rounded-full bg-accent/30 [animation-duration:1.6s]" />
              <span className="absolute -inset-3 rounded-full border border-accent/40" />
              <span className="absolute -inset-7 rounded-full border border-accent/20" />
              <Mic className="relative h-9 w-9 sm:h-10 sm:w-10" strokeWidth={2.2} />
            </div>
          </div>
        </div>

        <div data-ti-copy className="absolute inset-x-0 bottom-[8%] flex flex-col items-center px-5 text-center">
          <p data-ti-speaker-chip className="mb-4 inline-flex items-center gap-2 rounded-full border border-fg/15 bg-bg-elevated/70 px-3.5 py-1.5 text-xs backdrop-blur">
            <span className="flex h-3 items-end gap-[2px]" aria-hidden>
              {[0, 1, 2, 3].map((b) => (
                <span key={b} className="w-[2px] origin-bottom rounded-full bg-accent animate-[eq_0.9s_ease-in-out_infinite]" style={{ height: "100%", animationDelay: `${b * -0.22}s` }} />
              ))}
            </span>
            <span className="text-fg-muted">Now speaking</span>
            <span data-ti-speaker className="font-semibold">
              {faces[0]?.name}
            </span>
          </p>
          <p className="overflow-hidden pb-[0.08em] font-display text-[clamp(2.25rem,7vw,5.5rem)] font-semibold leading-none tracking-tight">
            <span data-ti-title className="block">
              <span data-ti-num={total} className="tabular-nums">
                0
              </span>
              + <span className="text-accent">listeners</span>
            </span>
          </p>
          <ul className="mt-5 flex flex-wrap justify-center gap-2">
            {platforms.map(({ platform, followers }) => {
              const { Icon, color, label } = PLATFORMS[platform];
              return (
                <li key={platform} data-ti-fade className="inline-flex items-center gap-2 rounded-full border border-fg/15 bg-fg/5 px-3.5 py-1.5 text-sm backdrop-blur">
                  <Icon width={15} height={15} style={{ color }} />
                  <span data-ti-num={followers} className="font-semibold tabular-nums">
                    0
                  </span>
                  <span className="text-fg-muted">{label}</span>
                </li>
              );
            })}
          </ul>
          <p data-ti-fade className="mt-6 text-xs text-fg-muted">
            Tap or press Esc to skip
          </p>
        </div>
      </div>
    </>
  );
}
