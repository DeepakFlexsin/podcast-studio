"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "motion/react";

type RevealProps = Omit<HTMLMotionProps<"div">, "ref"> & {
  /** Delay in seconds, handy for staggering siblings. */
  delay?: number;
  /** Distance (px) the element travels upward while fading in. */
  y?: number;
  /** Render as a list item (inside <ul>/<ol>) instead of a div. */
  as?: "div" | "li";
};

/** Fade + rise into view once, when scrolled into the viewport. */
export function Reveal({ delay = 0, y = 28, as = "div", children, ...rest }: RevealProps) {
  const reduce = useReducedMotion();
  const animation = {
    initial: reduce ? false : { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-10% 0px" },
    transition: { duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] as const },
  };
  if (as === "li") {
    return (
      <motion.li {...animation} {...(rest as Omit<HTMLMotionProps<"li">, "ref">)}>
        {children}
      </motion.li>
    );
  }
  return (
    <motion.div {...animation} {...rest}>
      {children}
    </motion.div>
  );
}
