"use client";

import { Trash2 } from "lucide-react";
import { deleteEnquiry } from "@/app/actions/admin";

/** Delete with a confirmation, so a lead is never lost to a misclick. */
export function DeleteEnquiry({ id, name }: { id: string; name: string }) {
  return (
    <button
      type="submit"
      formAction={deleteEnquiry.bind(null, id)}
      onClick={(e) => {
        if (!confirm(`Delete the enquiry from ${name}? This can't be undone.`)) e.preventDefault();
      }}
      aria-label={`Delete enquiry from ${name}`}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-fg-muted hover:border-red-500 hover:text-red-500"
    >
      <Trash2 className="h-4 w-4" aria-hidden />
    </button>
  );
}
