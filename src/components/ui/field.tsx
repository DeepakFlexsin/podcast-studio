import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Form building blocks with visible labels and inline errors (WCAG-friendly). */

const control =
  "w-full rounded-2xl border border-border bg-bg px-4 py-3 text-[0.95rem] text-fg placeholder:text-fg-muted/70 transition-[border-color,box-shadow] duration-200 hover:border-fg/30 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15 aria-[invalid=true]:border-red-500";

export function Field({
  label,
  name,
  error,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  name: string;
  error?: string[];
  hint?: ReactNode;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={name} className="text-sm font-medium">
        {label}
        {required && <span className="text-accent"> *</span>}
      </label>
      {children}
      {hint && !error?.length && <p className="text-xs text-fg-muted">{hint}</p>}
      {error?.length ? (
        <p id={`${name}-error`} role="alert" className="text-xs font-medium text-red-500">
          {error[0]}
        </p>
      ) : null}
    </div>
  );
}

type WithError = { invalid?: boolean };

export function Input({ className, invalid, ...props }: ComponentProps<"input"> & WithError) {
  return (
    <input
      id={props.name}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.name}-error` : undefined}
      className={cn(control, className)}
      {...props}
    />
  );
}

export function Textarea({ className, invalid, ...props }: ComponentProps<"textarea"> & WithError) {
  return (
    <textarea
      id={props.name}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.name}-error` : undefined}
      className={cn(control, "min-h-32 resize-y leading-relaxed", className)}
      {...props}
    />
  );
}

export function Select({ className, invalid, ...props }: ComponentProps<"select"> & WithError) {
  return (
    <select
      id={props.name}
      aria-invalid={invalid || undefined}
      className={cn(control, "appearance-none bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10", className)}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
      }}
      {...props}
    />
  );
}

export function Checkbox({ label, hint, ...props }: ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border p-4 transition-colors hover:border-fg/30">
      <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]" {...props} />
      <span>
        <span className="block text-sm font-medium">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-fg-muted">{hint}</span>}
      </span>
    </label>
  );
}
