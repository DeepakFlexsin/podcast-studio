import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { StackedShowcase } from "@/components/work/stacked-showcase";
import type { WorkCardData } from "@/components/work/work-card";

export function FeaturedWork({ works }: { works: (WorkCardData & { metrics: { value: string; label: string }[] })[] }) {
  if (!works.length) return null;
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-20 py-24 sm:py-32">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <Reveal>
            <SectionHeading eyebrow="Software we've built" title={<span id="work-title">Proof, not promises.</span>} />
          </Reveal>
          <Reveal delay={0.1}>
            <ButtonLink href="/development#builds" variant="secondary">
              All projects <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
          </Reveal>
        </div>
        <div className="mt-14">
          <StackedShowcase works={works} />
        </div>
      </Container>
    </section>
  );
}
