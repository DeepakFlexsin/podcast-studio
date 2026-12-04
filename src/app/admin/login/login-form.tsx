"use client";

import { startTransition, useActionState } from "react";
import { motion } from "motion/react";
import { Loader2, LockKeyhole } from "lucide-react";
import { login } from "@/app/actions/auth";
import { Field, Input } from "@/components/ui/field";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const [state, run, pending] = useActionState(login, null);
  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => run(fd));
      }}
      className="space-y-5 rounded-[2rem] border border-border bg-bg-elevated p-8"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <LockKeyhole className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h1 className="font-sans text-xl font-semibold tracking-normal">Admin login</h1>
          <p className="text-sm text-fg-muted">Manage talent, services, work and enquiries.</p>
        </div>
      </div>
      <Field label="Email" name="email">
        <Input name="email" type="email" autoComplete="username" required autoFocus />
      </Field>
      <Field label="Password" name="password">
        <Input name="password" type="password" autoComplete="current-password" required />
      </Field>
      {state && !state.ok && (
        <p role="alert" className="text-sm font-medium text-red-500">
          {state.message}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </motion.form>
  );
}
