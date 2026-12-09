"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

import { cn, CURRENCY_META } from "@/lib/utils";
import { useCurrencyStore } from "@/store";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiUrl } from "@/lib/api";
// Convert a 2-letter country code (e.g. "US") into its flag emoji (e.g. 🇺🇸).
function flagEmoji(cc: string): string {
  if (!cc || cc.length !== 2) return "🌐";
  const base = 0x1f1e6;
  const A = "A".charCodeAt(0);
  return String.fromCodePoint(
    base + (cc.charCodeAt(0) - A),
    base + (cc.charCodeAt(1) - A)
  );
}

const ONE_HOUR = 60 * 60 * 1000;

interface CurrencySwitcherProps {
  /** Visual variant — "compact" for navbar, "block" for mobile drawer. */
  variant?: "compact" | "block";
  className?: string;
}

export function CurrencySwitcher({
  variant = "compact",
  className,
}: CurrencySwitcherProps) {
  const currency = useCurrencyStore((s) => s.currency);
  const setCurrency = useCurrencyStore((s) => s.setCurrency);
  const ratesLoadedAt = useCurrencyStore((s) => s.ratesLoadedAt);
  const setRates = useCurrencyStore((s) => s.setRates);

  const [hydrated, setHydrated] = React.useState(false);

  // Fetch rates on mount if missing or stale (>1h).
  React.useEffect(() => {
    setHydrated(true);
    const stale =
      ratesLoadedAt === null || Date.now() - ratesLoadedAt > ONE_HOUR;
    if (!stale) return;
    let cancelled = false;
    fetch(apiUrl("/api/currency/rates"))
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data?.rates) return;
        setRates(data.rates as Record<string, number>);
      })
      .catch(() => {
        /* silent — store already has FALLBACK_RATES */
      });
    return () => {
      cancelled = true;
    };
  }, [ratesLoadedAt, setRates]);

  const meta = CURRENCY_META[currency] ?? CURRENCY_META.USD;
  const codes = Object.keys(CURRENCY_META);

  const handleSelect = (code: string) => {
    setCurrency(code);
    const m = CURRENCY_META[code];
    toast(`Currency switched to ${code}`, {
      description: m ? `Showing prices in ${m.label}` : undefined,
    });
  };

  const triggerClasses =
    variant === "block"
      ? "w-full justify-between rounded-md border border-haven-slate-200 bg-white px-4 py-3 text-sm font-medium text-haven-slate-700 hover:border-gold hover:text-gold transition-colors"
      : "inline-flex items-center gap-1.5 rounded-full border border-transparent px-2.5 py-1.5 text-sm font-medium transition-colors hover:border-haven-slate-200";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Change currency, current ${meta.label}`}
        className={cn(
          "group/trigger",
          triggerClasses,
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/40 focus-visible:ring-offset-1",
          variant === "compact" && "data-[state=open]:bg-haven-parchment/60",
          className
        )}
      >
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="text-base leading-none">
            {hydrated ? flagEmoji(meta.flag) : "🌐"}
          </span>
          <span className="tabular-nums">{currency}</span>
        </span>
        <ChevronDown className="h-3.5 w-3.5 opacity-60 transition-transform duration-200 group-data-[state=open]/trigger:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={variant === "block" ? "start" : "end"}
        sideOffset={6}
        className="w-56 rounded-md border-haven-slate-200 bg-white p-1 shadow-elevated"
      >
        <DropdownMenuLabel className="px-2 py-1.5 text-xs font-medium uppercase tracking-[0.12em] text-haven-slate-500">
          Select currency
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-haven-slate-200" />
        {codes.map((code) => {
          const m = CURRENCY_META[code];
          const isActive = code === currency;
          return (
            <DropdownMenuItem
              key={code}
              onSelect={() => handleSelect(code)}
              className={cn(
                "group flex cursor-pointer items-center gap-3 rounded-sm px-2 py-2 text-sm text-haven-slate-700 transition-colors hover:bg-haven-parchment/70 hover:text-haven-slate-900 focus:bg-haven-parchment/70 focus:text-haven-slate-900",
                isActive && "text-gold"
              )}
            >
              <span aria-hidden className="text-base leading-none">
                {flagEmoji(m.flag)}
              </span>
              <span className="flex flex-1 flex-col">
                <span className="font-medium leading-tight">{m.code}</span>
                <span className="text-xs text-haven-slate-500 leading-tight">
                  {m.label}
                </span>
              </span>
              {isActive && (
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="text-gold"
                >
                  <Check className="h-4 w-4" />
                </motion.span>
              )}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default CurrencySwitcher;
