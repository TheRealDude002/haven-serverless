"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  RotateCcw,
  X,
  WifiOff,
  Send,
  Gauge,
  AlertTriangle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/property/PropertyCard";
import { useUIStore, type ChatMessage, type UsageInfo } from "@/store";
import { apiUrl } from "@/lib/api";
import { withFingerprintHeader } from "@/lib/fingerprint";
import { cn } from "@/lib/utils";
import type { Property } from "@/types";

const EXAMPLE_PROMPTS = [
  "2-bed flat in London under £1.5M with a balcony",
  "Family house in New York near Central Park",
  "Off-plan penthouse in Dubai with sea views",
  "Tell me about Haven's buying service",
  "Who are Haven's agents in Lagos?",
];

function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 py-1">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-2 w-2 rounded-full bg-gold"
          animate={{ y: [0, -4, 0] }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            ease: "easeOut",
            delay: i * 0.15,
          }}
        />
      ))}
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="bg-gold text-white rounded-2xl rounded-tr-sm p-3 max-w-[90%] sm:max-w-[80%]">
          <p className="text-sm leading-relaxed whitespace-pre-wrap">
            {message.content}
          </p>
        </div>
      </div>
    );
  }

  const inScope = message.inScope !== false;

  return (
    <div className="flex">
      <div
        className={cn(
          "border border-border shadow-card rounded-2xl rounded-tl-sm p-3 sm:p-4 max-w-[92%] sm:max-w-[85%] space-y-3",
          inScope ? "bg-card" : "bg-amber-50/40 dark:bg-amber-900/10"
        )}
      >
        {!inScope && (
          <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-400 pb-1 border-b border-amber-200/60 dark:border-amber-700/30">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            <span>Out of scope — Haven AI only helps with Haven-related queries.</span>
          </div>
        )}
        {message.degraded && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground pb-1 border-b border-border">
            <WifiOff className="h-4 w-4 text-gold flex-shrink-0" />
            <span>
              AI suggestions temporarily unavailable — showing smart matches.
            </span>
          </div>
        )}
        <p className="text-sm text-card-foreground leading-relaxed whitespace-pre-wrap">
          {message.content}
        </p>
        {message.properties && message.properties.length > 0 && (
          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            {message.properties.slice(0, 3).map((p) => (
              <PropertyCard key={p.id} property={p} compact />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Compact session-usage bar shown in the modal header.
 *
 * Visually:
 *   ┌─────────────────────────────────────────────┐
 *   │ Haven AI               [3/15 left]  [████░░] │   ← bar turns amber at >80%, red at 100%
 *   └─────────────────────────────────────────────┘
 */
function UsageBar({ usage }: { usage: UsageInfo | null }) {
  if (!usage || usage.limit === 0) return null;

  const pct = Math.min(100, usage.pct);
  const isExhausted = usage.remaining === 0;
  const isNearLimit = pct >= 80 && !isExhausted;

  const barColor = isExhausted
    ? "bg-haven-error"
    : isNearLimit
    ? "bg-amber-500"
    : "bg-gold";

  return (
    <div className="flex flex-col items-end gap-1 min-w-[110px] sm:min-w-[140px]">
      <div className="flex items-center gap-1.5 text-[11px] text-haven-slate-300">
        <Gauge className="h-3 w-3 flex-shrink-0" />
        <span className="tabular-nums whitespace-nowrap">
          <span className="sm:hidden">{usage.remaining}/{usage.limit}</span>
          <span className="hidden sm:inline">{usage.remaining} / {usage.limit} left today</span>
        </span>
      </div>
      <div
        className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={usage.limit}
        aria-valuenow={usage.count}
        aria-label="Haven AI daily quota used"
      >
        <motion.div
          className={cn("h-full rounded-full transition-all", barColor)}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function AIFinderModalInner() {
  const aiOpen = useUIStore((s) => s.aiOpen);
  const setAiOpen = useUIStore((s) => s.setAiOpen);

  // Chat session lives in the zustand store so it survives Dialog unmount
  // (when the modal closes, Radix Portal unmounts DialogContent, which
  // would otherwise wipe local useState and reset the conversation).
  const messages = useUIStore((s) => s.aiMessages);
  const history = useUIStore((s) => s.aiHistory);
  const input = useUIStore((s) => s.aiInput);
  const usage = useUIStore((s) => s.aiUsage);
  const rateLimited = useUIStore((s) => s.aiRateLimited);
  const pushAIMessage = useUIStore((s) => s.pushAIMessage);
  const appendAIHistory = useUIStore((s) => s.appendAIHistory);
  const setAIInput = useUIStore((s) => s.setAIInput);
  const setAIUsage = useUIStore((s) => s.setAIUsage);
  const setAIRateLimited = useUIStore((s) => s.setAIRateLimited);
  const clearAIChat = useUIStore((s) => s.clearAIChat);

  // `loading` is transient UI state — fine as local useState.
  const [loading, setLoading] = React.useState(false);

  const scrollRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  // Fetch usage whenever the modal opens
  const refreshUsage = React.useCallback(async () => {
    try {
      const init = await withFingerprintHeader({});
      const res = await fetch(apiUrl("/api/ai/usage"), init);
      if (res.ok) {
        const data: UsageInfo = await res.json();
        setAIUsage(data);
        setAIRateLimited(!data.allowed);
      }
    } catch {
      // silent — usage bar is non-critical
    }
  }, [setAIUsage, setAIRateLimited]);

  React.useEffect(() => {
    if (aiOpen) refreshUsage();
  }, [aiOpen, refreshUsage]);

  const clearConversation = () => {
    clearAIChat();
  };

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading || rateLimited) return;

    const userMsg: ChatMessage = { role: "user", content: trimmed };
    pushAIMessage(userMsg);
    appendAIHistory({ role: "user", content: trimmed });
    setAIInput("");
    setLoading(true);

    try {
      const init = await withFingerprintHeader({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history }),
      });
      const res = await fetch(apiUrl("/api/ai/suggest"), init);

      // Handle rate-limit-exceeded
      if (res.status === 429) {
        const data = await res.json().catch(() => ({}));
        if (data?.usage) setAIUsage(data.usage);
        setAIRateLimited(true);
        pushAIMessage({
          role: "assistant",
          content:
            data?.message ||
            "You've reached your daily Haven AI message limit. Please come back tomorrow.",
          inScope: false,
        });
        return;
      }

      if (!res.ok) throw new Error("Network error");
      const data = await res.json();

      // Update usage from server response
      if (data?.usage) setAIUsage(data.usage);
      setAIRateLimited(false);

      const aiMsg: ChatMessage = {
        role: "assistant",
        content:
          data.message ?? "Here are some Haven listings that may match.",
        properties: Array.isArray(data.properties) ? data.properties : [],
        degraded: data.degraded === true,
        inScope: data.inScope !== false,
      };
      pushAIMessage(aiMsg);
      appendAIHistory({ role: "assistant", content: aiMsg.content });
    } catch {
      pushAIMessage({
        role: "assistant",
        content: "I couldn't reach the matching service. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={aiOpen} onOpenChange={setAiOpen}>
      <DialogContent
        showCloseButton={false}
        className="w-[calc(100vw-1.5rem)] sm:w-auto sm:min-w-[640px] max-w-4xl h-[90dvh] sm:h-[88vh] p-0 rounded-2xl overflow-hidden flex flex-col gap-0 mx-auto"
      >
        <DialogTitle className="sr-only">Haven AI</DialogTitle>
        <DialogDescription className="sr-only">
          Ask about Haven listings, neighbourhoods, agents, services, and the
          buying or renting process.
        </DialogDescription>

        {/* Header — responsive: compact on mobile, full on sm+ */}
        <div className="bg-haven-slate-900 text-white p-3 sm:p-6 flex items-center gap-2 sm:gap-4 flex-shrink-0">
          <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-gold" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-display text-lg sm:text-2xl text-white leading-none">
              Haven AI
            </h2>
            <p className="text-haven-slate-300 text-[11px] sm:text-sm mt-1 hidden xs:block sm:block">
              Listings · Neighbourhoods · Agents · Services
            </p>
          </div>
          <UsageBar usage={usage} />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={clearConversation}
            aria-label="Clear conversation"
            className="text-haven-slate-300 hover:text-white hover:bg-white/10 flex-shrink-0 h-9 w-9"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setAiOpen(false)}
            aria-label="Close Haven AI"
            className="text-haven-slate-300 hover:text-white hover:bg-white/10 flex-shrink-0 h-9 w-9"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Chat body */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-3 sm:space-y-4 bg-muted"
        >
          {messages.map((m, i) => (
            <MessageBubble key={i} message={m} />
          ))}
          {loading && (
            <div className="flex">
              <div className="bg-card border border-border shadow-card rounded-2xl rounded-tl-sm p-4 max-w-[85%] sm:max-w-[80%]">
                <TypingDots />
              </div>
            </div>
          )}
          {messages.length === 1 && !loading && !rateLimited && (
            <div className="pt-1 sm:pt-2">
              <p className="text-xs text-muted-foreground mb-2">
                Try one of these:
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
                {EXAMPLE_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAIInput(p)}
                    className="text-sm text-left px-3 py-2 rounded-xl sm:rounded-full border border-border bg-card text-foreground hover:border-gold hover:text-gold transition-colors w-full sm:w-auto"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer — input has text-base on mobile to prevent iOS zoom-on-focus */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="p-3 sm:p-4 border-t border-border bg-card flex items-center gap-2 sm:gap-3 flex-shrink-0"
        >
          <Input
            value={input}
            onChange={(e) => setAIInput(e.target.value)}
            aria-label="Describe your ideal home or ask about Haven"
            placeholder={
              rateLimited
                ? "Daily limit reached — come back tomorrow"
                : "Ask about a listing, area, agent, or service..."
            }
            disabled={loading || rateLimited}
            // iOS Safari zooms on input focus when font-size < 16px.
            // text-base (=16px) on mobile, smaller on desktop.
            className="flex-1 text-base sm:text-sm h-11 sm:h-10"
          />
          <Button
            type="submit"
            disabled={loading || !input.trim() || rateLimited}
            aria-label="Send message"
            className="bg-gold text-white hover:bg-gold-dark h-11 sm:h-10 px-3 sm:px-4 flex-shrink-0"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AIFinderModal() {
  return <AIFinderModalInner />;
}

export default AIFinderModal;
