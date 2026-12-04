import { stats } from "@/content/home";
import { Container } from "@/components/ui/container";
import { Counter } from "@/components/motion/counter";
import { Reveal } from "@/components/motion/reveal";

export function Stats() {
  return (
    <section aria-label="Studio in numbers" className="border-y border-border py-16">
      <Container>
        <dl className="grid grid-cols-2 gap-y-10 md:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08} className="flex flex-col-reverse items-center text-center md:border-l md:border-border md:first:border-l-0">
              <dt className="mt-2 text-sm text-fg-muted">{s.label}</dt>
              <dd className="font-display text-5xl font-semibold tracking-tight sm:text-6xl">
                <Counter to={s.to} suffix={s.suffix} />
              </dd>
            </Reveal>
          ))}
        </dl>
      </Container>
    </section>
  );
}
