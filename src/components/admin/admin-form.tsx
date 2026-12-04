"use client";

import { createContext, startTransition, useActionState, useContext, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import type { FieldErrors, FormState } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";

const ErrorsContext = createContext<FieldErrors>({});

/** Wraps an admin edit form: submits without resetting fields, shows inline errors + a saved toast. */
export function AdminForm({ action, children, footer }: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const [state, run, pending] = useActionState(action, null);

  return (
    <ErrorsContext.Provider value={state?.errors ?? {}}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          startTransition(() => run(fd));
        }}
        className="space-y-8"
      >
        {children}

        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-bg-elevated/90 p-4 backdrop-blur">
          <div aria-live="polite" className="min-h-6 text-sm">
            <AnimatePresence mode="wait">
              {state?.message && (
                <motion.p
                  key={state.message + String(state.ok)}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={state.ok ? "flex items-center gap-2 text-emerald-500" : "font-medium text-red-500"}
                >
                  {state.ok && <CheckCircle2 className="h-4 w-4" aria-hidden />}
                  {state.message}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-3">
            {footer}
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
              {pending ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      </form>
    </ErrorsContext.Provider>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-3xl border border-border bg-bg-elevated p-6 sm:p-8">
      <legend className="sr-only">{title}</legend>
      <h2 className="font-sans text-lg font-semibold tracking-normal">{title}</h2>
      {description && <p className="mt-1 text-sm text-fg-muted">{description}</p>}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

type Common = { name: string; label: string; required?: boolean; hint?: ReactNode; className?: string };

export function TextField({ name, label, required, hint, className, ...rest }: Common & React.ComponentProps<"input">) {
  const e = useContext(ErrorsContext)[name];
  return (
    <Field label={label} name={name} error={e} hint={hint} required={required} className={className}>
      <Input name={name} invalid={!!e} {...rest} />
    </Field>
  );
}

export function TextAreaField({ name, label, required, hint, className, ...rest }: Common & React.ComponentProps<"textarea">) {
  const e = useContext(ErrorsContext)[name];
  return (
    <Field label={label} name={name} error={e} hint={hint} required={required} className={className ?? "sm:col-span-2"}>
      <Textarea name={name} invalid={!!e} {...rest} />
    </Field>
  );
}

export function SelectField({ name, label, required, hint, className, children, ...rest }: Common & React.ComponentProps<"select">) {
  const e = useContext(ErrorsContext)[name];
  return (
    <Field label={label} name={name} error={e} hint={hint} required={required} className={className}>
      <Select name={name} invalid={!!e} {...rest}>
        {children}
      </Select>
    </Field>
  );
}

export function ToggleField({ name, label, hint, defaultChecked }: { name: string; label: string; hint?: string; defaultChecked?: boolean }) {
  const e = useContext(ErrorsContext)[name];
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border p-4 transition-colors hover:border-fg/30 has-[:checked]:border-accent/60">
        <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--accent)]" />
        <span>
          <span className="block text-sm font-medium">{label}</span>
          {hint && <span className="mt-0.5 block text-xs text-fg-muted">{hint}</span>}
        </span>
      </label>
      {e?.length ? (
        <p role="alert" className="mt-2 text-xs font-medium text-red-500">
          {e[0]}
        </p>
      ) : null}
    </div>
  );
}

export function ColorField({ name, label, defaultValue = "#ff5a36" }: { name: string; label: string; defaultValue?: string }) {
  const e = useContext(ErrorsContext)[name];
  return (
    <Field label={label} name={name} error={e} hint="Used for gradients and highlights on this item.">
      <div className="flex items-center gap-3">
        <input
          type="color"
          defaultValue={defaultValue}
          aria-label={`${label} picker`}
          onChange={(ev) => {
            const text = ev.currentTarget.parentElement?.querySelector<HTMLInputElement>(`input[name="${name}"]`);
            if (text) text.value = ev.currentTarget.value;
          }}
          className="h-12 w-14 cursor-pointer rounded-xl border border-border bg-transparent"
        />
        <Input name={name} defaultValue={defaultValue} invalid={!!e} className="font-mono" />
      </div>
    </Field>
  );
}
