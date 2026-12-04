import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageHeader({ title, description, back }: { title: string; description?: string; back?: { href: string; label: string } }) {
  return (
    <header className="mb-8">
      {back && (
        <Link href={back.href} className="mb-4 inline-flex items-center gap-2 text-sm text-fg-muted hover:text-fg">
          <ArrowLeft className="h-4 w-4" aria-hidden /> {back.label}
        </Link>
      )}
      <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
      {description && <p className="mt-2 text-fg-muted">{description}</p>}
    </header>
  );
}
