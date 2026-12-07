"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cloneElement, startTransition, useActionState, useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { Eye, EyeOff, Loader2, LockKeyhole, Mail, User } from "lucide-react";
import { register, signIn } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Mode = "signin" | "register";

/** Sign in / create account, email + password only. Returns to ?next= after success. */
export function AuthForm() {
  const params = useSearchParams();
  const next = params.get("next") ?? "/account";
  const [mode, setMode] = useState<Mode>(params.get("mode") === "register" ? "register" : "signin");
  const booking = next.includes("/book");

  return (
    <MotionConfig reducedMotion="user">
      <div className="rounded-[2rem] border border-border bg-bg-elevated p-6 shadow-[0_40px_120px_-60px_var(--accent)] sm:p-8">
        <LayoutGroup id="auth-tabs">
          <div role="tablist" aria-label="Account" className="grid grid-cols-2 rounded-full border border-border p-1">
            {(["signin", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={cn("relative h-11 rounded-full text-sm font-semibold transition-colors", mode === m ? "text-accent-fg" : "text-fg-muted hover:text-fg")}
              >
                {mode === m && (
                  <motion.span layoutId="auth-tab" className="absolute inset-0 -z-10 rounded-full bg-accent" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
                {m === "signin" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>
        </LayoutGroup>

        <div className="mt-6">
          <h1 className="font-sans text-2xl font-semibold tracking-normal">{mode === "signin" ? "Welcome back" : "Create your account"}</h1>
          <p className="mt-1 text-sm text-fg-muted">
            {booking
              ? "Sign in to send your booking request and track it."
              : mode === "signin"
                ? "See and manage your bookings."
                : "Book creators and track every request in one place."}
          </p>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mode}
            initial={{ opacity: 0, x: mode === "register" ? 16 : -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <Form mode={mode} next={next} onSwitch={setMode} />
          </motion.div>
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

function Form({ mode, next, onSwitch }: { mode: Mode; next: string; onSwitch: (m: Mode) => void }) {
  const [state, run, pending] = useActionState(mode === "signin" ? signIn : register, null);
  const [show, setShow] = useState(false);
  const [password, setPassword] = useState("");
  const ref = useRef<HTMLFormElement>(null);
  const e = state?.errors ?? {};

  // Focus the first field with an error after a failed submit.
  useEffect(() => {
    const first = ["name", "email", "password"].find((k) => state?.errors?.[k]);
    if (first) ref.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state]);

  const strength = password.length === 0 ? 0 : password.length < 8 ? 1 : /[A-Z]/.test(password) && /\d/.test(password) && password.length >= 10 ? 3 : 2;

  return (
    <form
      ref={ref}
      noValidate
      onSubmit={(ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        startTransition(() => run(fd));
      }}
      className="mt-6 space-y-4"
    >
      <input type="hidden" name="next" value={next} />
      {mode === "register" && (
        <AuthField label="Full name" name="name" icon={User} error={e.name?.[0]}>
          <input name="name" autoComplete="name" required />
        </AuthField>
      )}
      <AuthField label="Email" name="email" icon={Mail} error={e.email?.[0]}>
        <input name="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="off" spellCheck={false} required placeholder="name@company.com" />
      </AuthField>
      <AuthField
        label="Password"
        name="password"
        icon={LockKeyhole}
        error={e.password?.[0]}
        action={
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
            className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-fg-muted hover:bg-fg/10 hover:text-fg"
          >
            {show ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
          </button>
        }
      >
        <input
          name="password"
          type={show ? "text" : "password"}
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          required
          minLength={mode === "register" ? 8 : undefined}
          value={password}
          onChange={(ev) => setPassword(ev.target.value)}
        />
      </AuthField>
      {mode === "register" && (
        <div aria-hidden className="flex items-center gap-2">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors duration-300",
                strength >= n ? (strength === 1 ? "bg-red-500" : strength === 2 ? "bg-amber-500" : "bg-emerald-500") : "bg-fg/10",
              )}
            />
          ))}
          <span className="w-16 text-right text-xs text-fg-muted">{["", "Too short", "Good", "Strong"][strength]}</span>
        </div>
      )}

      <p aria-live="polite" className="min-h-5 text-sm font-medium text-red-500">
        {state && !state.ok ? state.message : ""}
      </p>

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        {pending ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
      </Button>

      <p className="text-center text-sm text-fg-muted">
        {mode === "signin" ? "New here? " : "Already have an account? "}
        <button type="button" onClick={() => onSwitch(mode === "signin" ? "register" : "signin")} className="font-semibold text-accent hover:underline">
          {mode === "signin" ? "Create an account" : "Sign in"}
        </button>
      </p>
      {mode === "register" && (
        <p className="text-center text-xs text-fg-muted">
          By creating an account you agree to be contacted about your bookings. See our <Link href="/contact" className="underline">contact page</Link> for questions.
        </p>
      )}
    </form>
  );
}

function AuthField({
  label,
  name,
  icon: Icon,
  error,
  action,
  children,
}: {
  label: string;
  name: string;
  icon: typeof Mail;
  error?: string;
  action?: React.ReactNode;
  children: React.ReactElement<React.InputHTMLAttributes<HTMLInputElement>>;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={`auth-${name}`} className="text-sm font-medium">
        {label}
      </label>
      <div
        className={cn(
          "group/f relative rounded-2xl border bg-bg transition-[border-color,box-shadow] focus-within:ring-4",
          error ? "border-red-500 focus-within:ring-red-500/15" : "border-border hover:border-fg/30 focus-within:border-accent focus-within:ring-accent/15",
        )}
      >
        <Icon aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted group-focus-within/f:text-accent" />
        <div className="[&>input]:h-12 [&>input]:w-full [&>input]:bg-transparent [&>input]:pl-11 [&>input]:pr-12 [&>input]:outline-none [&>input]:placeholder:text-fg-muted/60">
          {/* Wire label + error to the input. */}
          {cloneElement(children, {
            id: `auth-${name}`,
            "aria-invalid": error ? true : undefined,
            "aria-describedby": error ? `auth-${name}-error` : undefined,
          })}
        </div>
        {action}
      </div>
      {error && (
        <p id={`auth-${name}-error`} role="alert" className="text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}
