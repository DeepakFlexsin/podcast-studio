"use client";

import { motion, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, MoveHorizontal } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { TalentCard, type TalentCardData } from "@/components/talent/talent-card";

/** Draggable talent carousel (Motion drag with inertia). Also scrolls with keyboard via the links. */
export function FeaturedTalent({ talent }: { talent: TalentCardData[] }) {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [limit, setLimit] = useState(0);
  const x = useMotionValue(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const measure = () => {
      if (!viewport.current || !track.current) return;
      setLimit(Math.max(0, track.current.scrollWidth - viewport.current.clientWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (viewport.current) ro.observe(viewport.current);
    return () => ro.disconnect();
  }, [talent.length]);

  if (!talent.length) return null;

  return (
    <section aria-labelledby="talent-title" className="overflow-hidden py-24 sm:py-32">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="Our podcast hosts"
              title={<span id="talent-title">Hosts your listeners will tune in for.</span>}
              lede="This is what we do best. Pick a host from our roster and we handle the booking, contract and recording. Every profile is listed with the host's permission."
            />
          </Reveal>
          <Reveal delay={0.1} className="flex items-center gap-4">
            <span className="hidden items-center gap-2 text-sm text-fg-muted md:inline-flex">
              <MoveHorizontal className="h-4 w-4" aria-hidden /> Drag
            </span>
            <ButtonLink href="/talent" variant="secondary">
              All podcast hosts <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </Reveal>
        </div>
      </Container>

      <div ref={viewport} className="mt-14 pl-5 sm:pl-8 xl:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        <motion.ul
          ref={track}
          drag={reduce || limit === 0 ? false : "x"}
          dragConstraints={{ left: -limit - 32, right: 0 }}
          dragElastic={0.08}
          style={{ x }}
          className="flex w-max cursor-grab gap-5 pr-8 active:cursor-grabbing"
        >
          {talent.map((t, i) => (
            <li key={t.slug} className="w-[78vw] shrink-0 sm:w-[340px]">
              <TalentCard t={t} priority={i < 3} />
            </li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
