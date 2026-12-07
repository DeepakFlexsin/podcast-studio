import type { BookingStatus } from "./validation";

export type { BookingStatus };

export const statusStyle: Record<BookingStatus, { label: string; cls: string; note: string }> = {
  pending: { label: "Pending", cls: "bg-amber-500/15 text-amber-600 dark:text-amber-400", note: "We're checking availability. Expect a reply within 24 hours." },
  confirmed: { label: "Confirmed", cls: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", note: "You're booked. Our team will be in touch with the next steps." },
  declined: { label: "Not available", cls: "bg-red-500/15 text-red-600 dark:text-red-400", note: "Unfortunately this date doesn't work. Try another creator or date." },
  completed: { label: "Completed", cls: "bg-sky-500/15 text-sky-600 dark:text-sky-400", note: "Done. Thanks for booking with us." },
  cancelled: { label: "Cancelled", cls: "bg-fg/10 text-fg-muted", note: "You cancelled this request." },
};
