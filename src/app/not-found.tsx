import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Container className="flex min-h-[70vh] flex-col items-start justify-center pt-32">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">404 · Not found</p>
      <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-[1] sm:text-7xl">
        This page doesn&apos;t exist (yet).
      </h1>
      <p className="mt-6 max-w-xl text-lg text-fg-muted">
        The link may be out of date, or the page was moved. Try the home page, or tell us what you were looking for.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <ButtonLink href="/">Back to home</ButtonLink>
        <ButtonLink href="/contact" variant="secondary">
          Contact us
        </ButtonLink>
      </div>
    </Container>
  );
}
