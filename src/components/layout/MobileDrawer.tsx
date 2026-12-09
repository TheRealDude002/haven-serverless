"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Heart, Home, Sparkles, X } from "lucide-react";

import { useShortlistStore, useUIStore } from "@/store";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetClose,
} from "@/components/ui/sheet";
import { CurrencySwitcher } from "./CurrencySwitcher";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS: { href: string; label: string }[] = [
  { href: "/listings", label: "Listings" },
  { href: "/neighborhoods", label: "Neighbourhoods" },
  { href: "/agents", label: "Agents" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

interface MobileDrawerProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

export function MobileDrawer({ open, onOpenChange }: MobileDrawerProps) {
  const shortlistCount = useShortlistStore((s) => s.ids.length);
  const setShortlistOpen = useUIStore((s) => s.setShortlistOpen);
  const setAiOpen = useUIStore((s) => s.setAiOpen);
  const pathname = usePathname();

  const close = React.useCallback(() => onOpenChange(false), [onOpenChange]);

  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        hideClose
        className="w-[88vw] max-w-sm border-l border-border bg-background p-0"
        aria-describedby={undefined}
      >
        <SheetTitle className="sr-only">Haven navigation menu</SheetTitle>

        <div className="flex h-full flex-col">
          {/* Logo + close + theme toggle — with proper spacing */}
          <div className="flex items-center justify-between border-b border-border px-5 py-4 gap-3">
            <Link
              href="/"
              onClick={close}
              aria-label="Haven home"
              className="group flex items-center gap-2 min-w-0"
            >
              <Home className="h-5 w-5 text-gold flex-shrink-0" />
              <span className="font-display text-2xl font-light tracking-tight text-foreground truncate">
                Haven
              </span>
            </Link>

            {/* Right-side action cluster: theme toggle + close, with comfortable gap */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <ThemeToggle />
              {/* Visible separator so the two buttons never visually merge */}
              <span
                aria-hidden="true"
                className="h-6 w-px bg-border"
              />
              <SheetClose asChild>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted hover:text-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/40"
                >
                  <X className="h-5 w-5" />
                </button>
              </SheetClose>
            </div>
          </div>

          {/* Nav links */}
          <nav className="flex-1 overflow-y-auto px-5 py-5" aria-label="Mobile">
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((link, i) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.28,
                    ease: "easeOut",
                    delay: 0.03 * i,
                  }}
                >
                  <Link
                    href={link.href}
                    onClick={close}
                    className="group flex w-full items-center justify-between rounded-md px-2 py-2.5 text-left transition-colors hover:bg-muted"
                  >
                    <span
                      className={`font-display text-2xl font-light tracking-tight transition-colors group-hover:text-gold ${
                        isActive(link.href)
                          ? "text-gold"
                          : "text-foreground"
                      }`}
                    >
                      {link.label}
                    </span>
                    <ArrowRight className="h-4 w-4 -translate-x-1 text-gold opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
                  </Link>
                </motion.li>
              ))}
            </ul>

            {/* Inline currency switcher */}
            <div className="mt-8">
              <p className="mb-2 px-2 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
                Currency
              </p>
              <CurrencySwitcher variant="block" />
            </div>
          </nav>

          {/* Action rows */}
          <div className="border-t border-border px-5 py-4">
            <button
              type="button"
              onClick={() => {
                close();
                setShortlistOpen(true);
              }}
              className="flex w-full items-center justify-between rounded-md px-2 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted hover:text-gold"
            >
              <span className="flex items-center gap-3">
                <Heart className="h-4 w-4 text-gold" />
                Shortlist
              </span>
              {shortlistCount > 0 && (
                <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-gold px-1.5 text-xs font-semibold text-white">
                  {shortlistCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                close();
                setAiOpen(true);
              }}
              className="mt-1 flex w-full items-center gap-3 rounded-md px-2 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted hover:text-gold"
            >
              <Sparkles className="h-4 w-4 text-gold" />
              Haven AI
            </button>
          </div>

          {/* Footer */}
          <div className="border-t border-border px-5 py-4">
            <p className="font-display text-sm italic text-haven-warm-neutral">
              Find Your Haven
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default MobileDrawer;

export type { MobileDrawerProps };
