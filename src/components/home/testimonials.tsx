import { Quote } from "lucide-react";
import { testimonials } from "@/content/home";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";

function Card({ t }: { t: (typeof testimonials)[number] }) {
  return (
    <figure className="flex w-[min(85vw,420px)] shrink-0 flex-col justify-between gap-8 rounded-[var(--radius-card)] border border-border bg-bg-elevated p-8">
      <Quote className="h-7 w-7 text-accent" aria-hidden />
      <blockquote className="text-lg leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
      <figcaption>
        <span className="block font-semibold">{t.name}</span>
        <span className="block text-sm text-fg-muted">{t.role}</span>
      </figcaption>
    </figure>
  );
}

/**
 * Infinite marquee that pauses on hover/focus. The track is duplicated for a
 * seamless loop; the copy is aria-hidden so screen readers hear each quote once.
 * Reduced motion: the marquee becomes a horizontally scrollable row.
 */
export function Testimonials() {
  return (
    <section aria-labelledby="testimonials-title" className="py-24 sm:py-32">
      <Container>
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Kind words"
            title={<span id="testimonials-title">Brands and founders on working with us.</span>}
          />
        </Reveal>
      </Container>

      <div className="group relative mt-14 overflow-x-auto [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)] motion-safe:overflow-hidden">
        {/* Two identical halves, each with trailing padding equal to the gap, so -50% loops seamlessly. */}
        <div className="flex w-max pl-4 motion-safe:animate-[marquee_60s_linear_infinite] motion-safe:group-hover:[animation-play-state:paused] motion-safe:group-focus-within:[animation-play-state:paused]">
          <div className="flex gap-4 pr-4">
            {testimonials.map((t) => (
              <Card key={t.name} t={t} />
            ))}
          </div>
          <div aria-hidden className="flex gap-4 pr-4 motion-reduce:hidden">
            {testimonials.map((t) => (
              <Card key={`dup-${t.name}`} t={t} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
