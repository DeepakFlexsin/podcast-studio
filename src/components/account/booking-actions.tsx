"use client";

import { useState, useTransition } from "react";
import { Loader2, X } from "lucide-react";
import { cancelBooking, signOut } from "@/app/actions/account";
import { cn } from "@/lib/utils";

export function CancelBookingButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm text-fg-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
      >
        <X className="h-4 w-4" aria-hidden /> Cancel request
      </button>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirm cancellation">
      <span className="text-sm">Cancel this request?</span>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await cancelBooking(id);
            if (res && !res.ok) setError(res.message);
          })
        }
        className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-red-500 px-4 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Yes, cancel
      </button>
      <button type="button" disabled={pending} onClick={() => setConfirming(false)} className="min-h-11 rounded-full px-3 text-sm text-fg-muted hover:text-fg">
        Keep it
      </button>
      {error && (
        <p role="alert" className="w-full text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

export function SignOutButton({ className }: { className?: string }) {
  return (
    <form action={signOut}>
      <button type="submit" className={cn("min-h-11 rounded-full border border-border px-4 text-sm text-fg-muted transition-colors hover:border-fg/30 hover:text-fg", className)}>
        Sign out
      </button>
    </form>
  );
}
