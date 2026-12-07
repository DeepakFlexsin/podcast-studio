"use client";

import { useOptimistic, useTransition, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteItem, toggleFlag } from "@/app/actions/admin";
import { cn } from "@/lib/utils";

type Model = "talent" | "service" | "work" | "video" | "post";

/** Instant on/off switch for published / featured, with optimistic UI. */
export function FlagToggle({ model, id, flag, value, label }: {
  model: Model;
  id: string;
  flag: "published" | "featured";
  value: boolean;
  label: string;
}) {
  const [optimistic, setOptimistic] = useOptimistic(value);
  const [, start] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <span className="inline-flex flex-col items-start">
      <button
        type="button"
        role="switch"
        aria-checked={optimistic}
        aria-label={`${label}: ${optimistic ? "on" : "off"}`}
        onClick={() =>
          start(async () => {
            setError(null);
            setOptimistic(!optimistic);
            const res = await toggleFlag(model, id, flag, !optimistic);
            if (!res.ok) setError(res.message ?? "Failed");
          })
        }
        className="inline-flex min-h-11 items-center gap-2 text-xs text-fg-muted"
      >
        <span className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", optimistic ? "bg-accent" : "bg-fg/15")}>
          <span
            className={cn(
              "absolute left-0 top-1 h-4 w-4 rounded-full bg-white shadow transition-transform duration-300",
              optimistic ? "translate-x-5" : "translate-x-1",
            )}
          />
        </span>
        {label}
      </button>
      {error && <span className="max-w-44 text-[11px] text-red-500">{error}</span>}
    </span>
  );
}

export function DeleteButton({ model, id, name }: { model: Model; id: string; name: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (confirm(`Delete "${name}"? This can't be undone.`)) start(() => deleteItem(model, id));
      }}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm text-fg-muted transition-colors hover:border-red-500 hover:text-red-500"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Trash2 className="h-4 w-4" aria-hidden />}
      Delete
    </button>
  );
}
