"use client";

import { useActionState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteBooking, updateBooking } from "@/app/actions/admin";
import { bookingStatuses } from "@/lib/validation";
import { statusStyle, type BookingStatus } from "@/lib/booking-status";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function BookingUpdateForm({ id, status, adminNote, clientName }: { id: string; status: string; adminNote: string | null; clientName: string }) {
  const [state, action, pending] = useActionState(updateBooking.bind(null, id), null);
  return (
    <form action={action} className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-[auto_1fr_auto] sm:items-end">
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">Status</span>
        <select name="status" defaultValue={status} className="min-h-10 rounded-xl border border-border bg-bg px-3">
          {bookingStatuses.map((s) => (
            <option key={s} value={s}>
              {statusStyle[s as BookingStatus].label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium">
          Message to client <span className="font-normal text-fg-muted">(shown in their account and email)</span>
        </span>
        <input name="adminNote" defaultValue={adminNote ?? ""} maxLength={2000} placeholder="e.g. Confirmed for 4pm. Our manager will call you tomorrow." className="min-h-10 rounded-xl border border-border bg-bg px-3" />
      </label>
      <div className="flex items-center gap-2">
        <Button type="submit" size="sm" variant="secondary" className="h-10" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />} Update
        </Button>
        <button
          type="submit"
          formAction={deleteBooking.bind(null, id)}
          onClick={(e) => {
            if (!confirm(`Delete the booking from ${clientName}? This can't be undone.`)) e.preventDefault();
          }}
          aria-label={`Delete booking from ${clientName}`}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-fg-muted hover:border-red-500 hover:text-red-500"
        >
          <Trash2 className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <label className="flex min-h-10 items-center gap-2 text-sm text-fg-muted sm:col-span-3">
        <input type="checkbox" name="notify" defaultChecked className="h-4 w-4 accent-[var(--color-accent)]" /> Email the client about this update
      </label>
      <p aria-live="polite" className={cn("text-sm sm:col-span-3", state?.ok ? "text-emerald-500" : "text-red-500", !state && "sr-only")}>
        {state?.message}
      </p>
    </form>
  );
}
