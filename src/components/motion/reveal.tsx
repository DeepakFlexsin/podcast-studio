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

/** Fade + rise (with a soft focus-pull) into view once, when scrolled into the viewport. */
export function Reveal({ delay = 0, y = 24, as = "div", children, ...rest }: RevealProps) {
  const reduce = useReducedMotion();
  const animation = {
    initial: reduce ? false : { opacity: 0, y, filter: "blur(6px)" },
    // transitionEnd drops the filter afterwards: a lingering one creates a containing block for fixed children.
    whileInView: { opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } },
    viewport: { once: true, margin: "0px 0px -12% 0px" },
    transition: {
      default: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
      opacity: { duration: 0.6, delay, ease: "easeOut" as const },
      // Blur clears faster than the rise so text is crisp before it settles.
      filter: { duration: 0.5, delay, ease: "easeOut" as const },
    },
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
