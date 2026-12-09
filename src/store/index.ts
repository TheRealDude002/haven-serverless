"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useCallback } from "react";
import { FALLBACK_RATES, formatPrice, convertFromBase } from "@/lib/utils";

// ============================================================
// Currency store — global, persisted, live-converts USD prices
// ============================================================
interface CurrencyState {
  currency: string;
  rates: Record<string, number>;
  ratesLoadedAt: number | null;
  setCurrency: (c: string) => void;
  setRates: (r: Record<string, number>) => void;
  convert: (usd: number) => number;
  format: (usd: number) => string;
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      currency: "USD",
      rates: FALLBACK_RATES,
      ratesLoadedAt: null,
      setCurrency: (c) => set({ currency: c }),
      setRates: (r) => set({ rates: r, ratesLoadedAt: Date.now() }),
      convert: (base) => {
        const { currency, rates } = get();
        return convertFromBase(base, currency, rates);
      },
      format: (base) => {
        const { currency, rates } = get();
        return formatPrice(base, currency, rates);
      },
    }),
    {
      name: "haven-currency",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ currency: s.currency }),
    }
  )
);

/**
 * Reactive format hook — returns a function that re-renders when currency or
 * rates change. Use this instead of `useCurrencyStore(s => s.format)` which
 * returns a stable ref and does NOT re-render on currency change.
 */
export function useFormat(): (usd: number) => string {
  const currency = useCurrencyStore((s) => s.currency);
  const rates = useCurrencyStore((s) => s.rates);
  return useCallback(
    (usd: number) => formatPrice(usd, currency, rates),
    [currency, rates]
  );
}

// ============================================================
// Shortlist store — persisted
// ============================================================
interface ShortlistState {
  ids: string[];
  toggle: (id: string) => boolean; // returns true if added
  has: (id: string) => boolean;
  remove: (id: string) => void;
  clear: () => void;
}

export const useShortlistStore = create<ShortlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const exists = get().ids.includes(id);
        set({
          ids: exists
            ? get().ids.filter((x) => x !== id)
            : [...get().ids, id],
        });
        return !exists;
      },
      has: (id) => get().ids.includes(id),
      remove: (id) => set({ ids: get().ids.filter((x) => x !== id) }),
      clear: () => set({ ids: [] }),
    }),
    {
      name: "haven-shortlist",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// ============================================================
// Compare store — persisted, max 3
// ============================================================
interface CompareState {
  ids: string[];
  toggle: (id: string) => { ok: boolean; reason?: string };
  has: (id: string) => boolean;
  remove: (id: string) => void;
  clear: () => void;
}

export const useCompareStore = create<CompareState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const exists = get().ids.includes(id);
        if (exists) {
          set({ ids: get().ids.filter((x) => x !== id) });
          return { ok: true };
        }
        if (get().ids.length >= 3) {
          return { ok: false, reason: "You can compare up to 3 properties" };
        }
        set({ ids: [...get().ids, id] });
        return { ok: true };
      },
      has: (id) => get().ids.includes(id),
      remove: (id) => set({ ids: get().ids.filter((x) => x !== id) }),
      clear: () => set({ ids: [] }),
    }),
    {
      name: "haven-compare",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// ============================================================
// Recently viewed store — max 10, FIFO, persisted
// ============================================================
interface RecentlyViewedState {
  ids: string[];
  push: (id: string) => void;
  clear: () => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set, get) => ({
      ids: [],
      push: (id) => {
        const cur = get().ids.filter((x) => x !== id);
        set({ ids: [id, ...cur].slice(0, 10) });
      },
      clear: () => set({ ids: [] }),
    }),
    {
      name: "haven-recently-viewed",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// ============================================================
// UI store — ephemeral (not persisted). Controls global modals/drawers
// + the Haven AI chat session (so chats survive Dialog unmount/remount).
// ============================================================
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  properties?: import("@/types").Property[];
  degraded?: boolean;
  inScope?: boolean;
}

export interface UsageInfo {
  count: number;
  limit: number;
  remaining: number;
  pct: number;
  resetInSec: number;
  allowed: boolean;
}

const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "Hello — I'm Haven AI. Ask me about our listings (city, beds, budget, must-haves), our neighbourhoods, our agents, or our services and I'll do my best to help.",
};

interface UIState {
  // Modal open/close flags
  aiOpen: boolean;
  shortlistOpen: boolean;
  compareOpen: boolean;
  enquiryPropertySlug: string | null;
  detailPropertySlug: string | null;
  contactOpen: boolean;

  // Haven AI chat session — kept in the store so chats survive the Dialog
  // closing+reopening (Radix Portal unmounts Dialog content on close, which
  // would otherwise wipe local component state).
  aiMessages: ChatMessage[];
  aiHistory: { role: string; content: string }[];
  aiInput: string;
  aiUsage: UsageInfo | null;
  aiRateLimited: boolean;

  setAiOpen: (v: boolean) => void;
  setShortlistOpen: (v: boolean) => void;
  setCompareOpen: (v: boolean) => void;
  openEnquiry: (slug: string | null) => void;
  openDetail: (slug: string | null) => void;
  setContactOpen: (v: boolean) => void;

  // AI chat actions
  pushAIMessage: (msg: ChatMessage) => void;
  appendAIHistory: (h: { role: string; content: string }) => void;
  setAIInput: (s: string) => void;
  setAIUsage: (u: UsageInfo | null) => void;
  setAIRateLimited: (v: boolean) => void;
  clearAIChat: () => void;
}

export const useUIStore = create<UIState>()((set) => ({
  aiOpen: false,
  shortlistOpen: false,
  compareOpen: false,
  enquiryPropertySlug: null,
  detailPropertySlug: null,
  contactOpen: false,

  // AI chat session — initialised with the welcome message
  aiMessages: [WELCOME_MESSAGE],
  aiHistory: [],
  aiInput: "",
  aiUsage: null,
  aiRateLimited: false,

  setAiOpen: (v) => set({ aiOpen: v }),
  setShortlistOpen: (v) => set({ shortlistOpen: v }),
  setCompareOpen: (v) => set({ compareOpen: v }),
  openEnquiry: (slug) => set({ enquiryPropertySlug: slug }),
  openDetail: (slug) => set({ detailPropertySlug: slug }),
  setContactOpen: (v) => set({ contactOpen: v }),

  pushAIMessage: (msg) => set((s) => ({ aiMessages: [...s.aiMessages, msg] })),
  appendAIHistory: (h) => set((s) => ({ aiHistory: [...s.aiHistory, h] })),
  setAIInput: (s) => set({ aiInput: s }),
  setAIUsage: (u) => set({ aiUsage: u }),
  setAIRateLimited: (v) => set({ aiRateLimited: v }),
  clearAIChat: () => set({
    aiMessages: [WELCOME_MESSAGE],
    aiHistory: [],
    aiInput: "",
    aiRateLimited: false,
  }),
}));
