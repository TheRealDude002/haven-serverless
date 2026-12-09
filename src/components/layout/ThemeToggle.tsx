"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  /** Visual variant depending on navbar transparency state. */
  variant?: "over-dark" | "solid";
  className?: string;
}

export function ThemeToggle({ variant = "solid", className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Toggle theme"
      title="Toggle theme"
      className={cn(
        "relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/40",
        variant === "over-dark"
          ? "text-white/90 hover:bg-white/10 hover:text-white"
          : "text-foreground hover:bg-muted hover:text-gold",
        className
      )}
    >
      {!mounted ? (
        <Sun className="h-[18px] w-[18px]" />
      ) : isDark ? (
        <Sun className="h-[18px] w-[18px]" />
      ) : (
        <Moon className="h-[18px] w-[18px]" />
      )}
    </button>
  );
}

export default ThemeToggle;
