import { Container } from "@/components/ui/container";

/** Instant shell while an article streams in. */
export default function ArticleLoading() {
  return (
    <div aria-busy="true" aria-label="Loading article" className="animate-pulse pt-32 sm:pt-40">
      <Container className="max-w-4xl">
        <div className="h-4 w-32 rounded-full bg-fg/10" />
        <div className="mt-8 h-12 w-full rounded-2xl bg-fg/10 sm:h-16" />
        <div className="mt-3 h-12 w-2/3 rounded-2xl bg-fg/10 sm:h-16" />
        <div className="mt-6 h-5 w-full max-w-2xl rounded-full bg-fg/5" />
        <div className="mt-10 h-14 w-full rounded-2xl bg-fg/5" />
      </Container>
      <Container className="mt-10 max-w-6xl">
        <div className="aspect-[16/9] rounded-[var(--radius-card)] bg-fg/5" />
      </Container>
    </div>
  );
}
