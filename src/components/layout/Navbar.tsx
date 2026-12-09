"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Home, Menu, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { useShortlistStore, useUIStore } from "@/store";
import { CurrencySwitcher } from "./CurrencySwitcher";
import { MobileDrawer } from "./MobileDrawer";
import { ThemeToggle } from "./ThemeToggle";

const NAV_LINKS: { href: string; label: string }[] = [
  { href: "/listings", label: "Listings" },
  { href: "/neighborhoods", label: "Neighbourhoods" },
  { href: "/agents", label: "Agents" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const pathname = usePathname();

  const shortlistCount = useShortlistStore((s) => s.ids.length);
  const setAiOpen = useUIStore((s) => s.setAiOpen);
  const setShortlistOpen = useUIStore((s) => s.setShortlistOpen);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // On routes that don't begin with a dark hero, force the solid navbar.
  // (Every page in this app starts with a dark hero, so transparent-on-top
  // is the default. The homepage hero is also dark.)
  const overDark = !scrolled;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <motion.header
        initial={false}
        animate={{
          backgroundColor: scrolled
            ? "var(--navbar-bg-solid)"
            : "var(--navbar-bg-clear)",
          borderBottomColor: scrolled
            ? "var(--navbar-border-solid)"
            : "rgba(255,255,255,0)",
        }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b",
          scrolled ? "backdrop-blur-md shadow-card" : "border-transparent"
        )}
        style={
          {
            // CSS vars resolved per-theme via globals.css; inline so framer
            // can animate the rgba values.
            "--navbar-bg-clear": "rgba(20,17,13,0)",
            "--navbar-bg-solid": "rgba(255,255,255,0.85)",
            "--navbar-border-solid": "rgba(228,231,235,1)",
          } as React.CSSProperties
        }
      >
        {/* Override the solid background for dark mode via a className hack:
            we layer a translucent semantic surface instead. */}
        <div
          className={cn(
            "absolute inset-0 -z-10 transition-opacity duration-300",
            scrolled
              ? "bg-background/85 opacity-100 border-b border-border"
              : "opacity-0"
          )}
        />
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:h-20 lg:px-6">
          {/* Left — logo */}
          <Link
            href="/"
            aria-label="Haven — home"
            className="group flex items-center gap-2"
          >
            <Home className="h-5 w-5 text-gold" />
            <span
              className={cn(
                "font-display text-2xl font-light tracking-tight transition-colors duration-300",
                overDark ? "text-white" : "text-foreground"
              )}
            >
              Haven
            </span>
          </Link>

          {/* Center — nav links (desktop lg+) */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex lg:items-center lg:gap-5 xl:gap-6"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative py-2 transition-colors duration-200 focus:outline-none focus-visible:text-gold",
                    active
                      ? "text-gold"
                      : overDark
                      ? "text-white/85 hover:text-white"
                      : "text-muted-foreground hover:text-gold"
                  )}
                  style={{ fontSize: "13.5px", fontWeight: 500 }}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute left-0 right-0 -bottom-0.5 h-px bg-gold"
                      transition={{ duration: 0.25, ease: "easeOut" }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right — actions (desktop lg+) */}
          <div className="hidden items-center gap-1.5 lg:flex">
            <ThemeToggle variant={overDark ? "over-dark" : "solid"} />

            <CurrencySwitcher
              className={cn(
                "rounded-full border",
                overDark
                  ? "border-white/15 text-white/90 hover:border-white/40 hover:text-white"
                  : "border-border text-muted-foreground hover:border-gold hover:text-gold"
              )}
            />

            <button
              type="button"
              onClick={() => setShortlistOpen(true)}
              aria-label={`Open shortlist${shortlistCount > 0 ? `, ${shortlistCount} saved` : ""}`}
              className={cn(
                "relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/40",
                overDark
                  ? "text-white/90 hover:bg-white/10 hover:text-white"
                  : "text-muted-foreground hover:bg-muted hover:text-gold"
              )}
            >
              <Heart className="h-[18px] w-[18px]" />
              <AnimatePresence>
                {shortlistCount > 0 && (
                  <motion.span
                    key="badge"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold leading-none text-white"
                  >
                    {shortlistCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-gold-dark hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2"
            >
              <Sparkles className="h-4 w-4" />
              <span className="hidden xl:inline">Haven AI</span>
            </button>
          </div>

          {/* Mobile — hamburger */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors lg:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/40",
              overDark
                ? "text-white hover:bg-white/10"
                : "text-foreground hover:bg-muted"
            )}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </motion.header>

      <MobileDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
    </>
  );
}

export default Navbar;
