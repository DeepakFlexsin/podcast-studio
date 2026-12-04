"use client";

import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// three.js is only downloaded on devices that will actually render it.
const SoundWaveScene = dynamic(() => import("./sound-wave-scene"), { ssr: false });

type NavigatorExtras = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

/** Decide once on the client whether this device should get the 3D scene. */
function canRender3D() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.innerWidth < 768) return false;
  const nav = navigator as NavigatorExtras;
  if (nav.connection?.saveData) return false;
  if ((nav.deviceMemory ?? 8) < 4) return false;
  if ((nav.hardwareConcurrency ?? 8) < 4) return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Static, CSS-only equalizer shown on low-end devices / reduced motion / before 3D loads. */
function FallbackWave() {
  const bars = 48;
  return (
    <div aria-hidden className="absolute inset-x-0 bottom-0 flex h-24 items-end justify-center gap-[6px] opacity-30 sm:bottom-[12%] sm:h-40 sm:opacity-60">
      {Array.from({ length: bars }, (_, i) => {
        const h = 18 + Math.round(Math.abs(Math.sin(i * 0.45) * Math.cos(i * 0.13)) * 82);
        return (
          <span
            key={i}
            className="w-[3px] origin-bottom rounded-full bg-gradient-to-t from-accent/10 to-accent motion-safe:animate-[eq_1.6s_ease-in-out_infinite]"
            style={{ height: `${h}%`, animationDelay: `${(i % 12) * -0.13}s` }}
          />
        );
      })}
    </div>
  );
}

export function HeroVisual({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(true);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- capability check needs browser APIs
    setEnabled(canRender3D());
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const dark = resolvedTheme !== "light";

  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
      {enabled ? (
        <SoundWaveScene
          active={visible}
          accent={dark ? "#ff5a36" : "#d63a12"}
          base={dark ? "#3a2a3a" : "#b9a89f"}
        />
      ) : (
        <FallbackWave />
      )}
    </div>
  );
}
