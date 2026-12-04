"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

/**
 * Both icons are rendered and swapped with CSS (`dark:`), so the server
 * HTML matches the client and there's no hydration flash.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-fg transition-colors hover:border-fg/40"
      aria-label="Toggle light and dark mode"
    >
      <Sun className="h-[18px] w-[18px] scale-0 rotate-90 transition-transform duration-500 dark:scale-100 dark:rotate-0" />
      <Moon className="absolute h-[18px] w-[18px] scale-100 rotate-0 transition-transform duration-500 dark:scale-0 dark:-rotate-90" />
    </button>
  );
}
