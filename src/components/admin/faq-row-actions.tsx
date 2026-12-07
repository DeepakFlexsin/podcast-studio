"use client";

import { useTransition } from "react";
import { ArrowDown, ArrowUp, Loader2 } from "lucide-react";
import { moveFaq, toggleFaq } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

export function FaqRowActions({ id, published, first, last }: { id: string; published: boolean; first: boolean; last: boolean }) {
  const [pending, start] = useTransition();
  const btn = "flex h-9 w-9 items-center justify-center rounded-full border border-border text-fg-muted hover:text-fg disabled:opacity-30";
  return (
    <div className="flex items-center gap-2">
      {pending && <Loader2 className="h-4 w-4 animate-spin text-fg-muted" aria-hidden />}
      <button type="button" className={btn} disabled={first || pending} onClick={() => start(() => moveFaq(id, -1))} aria-label="Move up">
        <ArrowUp className="h-4 w-4" aria-hidden />
      </button>
      <button type="button" className={btn} disabled={last || pending} onClick={() => start(() => moveFaq(id, 1))} aria-label="Move down">
        <ArrowDown className="h-4 w-4" aria-hidden />
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => start(() => toggleFaq(id, !published))}
        aria-pressed={published}
        className={cn(
          "h-9 rounded-full px-3 text-xs font-semibold",
          published ? "bg-emerald-500/15 text-emerald-500" : "bg-fg/10 text-fg-muted",
        )}
      >
        {published ? "Published" : "Hidden"}
      </button>
    </div>
  );
}
