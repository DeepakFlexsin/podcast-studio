import { getSettings } from "@/lib/settings";
import { LoginForm } from "./login-form";

export const metadata = { title: "Log in" };

export default async function LoginPage() {
  const { name } = await getSettings();
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-5">
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-accent/20 blur-[140px]" />
      <div className="relative w-full max-w-md">
        <p className="mb-8 text-center font-display text-2xl font-semibold">{name}</p>
        <LoginForm />
      </div>
    </div>
  );
}
