import type { ReactNode } from "react";
import { SplitHeading } from "@/components/motion/split-heading";

/**
 * Eyebrow + large title + optional lede, used at the top of every section.
 * The title's characters flip up in 3D when scrolled into view (GSAP SplitText).
 */
export function SectionHeading({ eyebrow, title, lede, align = "left", as = "h2", className }: {
  eyebrow?: string;
  title: ReactNode;
  lede?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <SplitHeading as={as} eyebrow={eyebrow} lede={lede} align={align} wrapperClassName={className} onLoad={as === "h1"}>
      {title}
    </SplitHeading>
  );
}
