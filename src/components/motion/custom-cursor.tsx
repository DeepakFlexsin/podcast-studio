"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";

const INTERACTIVE = "a, button, [role='button'], [role='switch'], input, textarea, select, label, summary";

/**
 * A dot + ring cursor for fine-pointer desktops. The ring trails on a spring,
 * grows over links/buttons, squeezes on press and fades out when the pointer
 * leaves the window. Disabled for touch devices and prefers-reduced-motion.
 */
export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);
  const lastTarget = useRef<EventTarget | null>(null);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 320, damping: 30, mass: 0.45 });
  const ringY = useSpring(y, { stiffness: 320, damping: 30, mass: 0.45 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine) and (hover: hover)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- enabling after a client-only media check
    setEnabled(true);
    document.documentElement.classList.add("has-custom-cursor");

    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      // Only re-check what's under the pointer when the target changes.
      if (e.target !== lastTarget.current) {
        lastTarget.current = e.target;
        setHovering(Boolean((e.target as Element | null)?.closest?.(INTERACTIVE)));
      }
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);
    const leave = () => setVisible(false);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[100]"
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.25 }}
    >
      <motion.div
        className="absolute left-0 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-accent"
        style={{ x, y }}
        animate={{ scale: hovering ? 0 : pressed ? 0.6 : 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
      <motion.div
        className="absolute left-0 top-0 -ml-7 -mt-7 h-14 w-14 rounded-full border border-accent/70"
        style={{ x: ringX, y: ringY }}
        animate={{
          scale: pressed ? (hovering ? 0.85 : 0.45) : hovering ? 1 : 0.57,
          opacity: hovering ? 0.95 : 0.5,
          backgroundColor: hovering ? "color-mix(in oklab, var(--accent) 12%, transparent)" : "rgba(0,0,0,0)",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
      />
    </motion.div>
  );
}
