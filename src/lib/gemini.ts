/**
 * Haven AI — Gemini API client wrapper.
 *
 * Primary LLM provider for Haven AI. Uses Google's Generative Language REST
 * API via fetch (no SDK dependency) so it works in both the Next.js edge /
 * node runtimes and the Express backend.
 *
 * Configuration:
 *   - GEMINI_API_KEY   (required for Gemini to be active)
 *   - GEMINI_MODEL      (optional — defaults to "gemini-1.5-flash")
 *
 * If GEMINI_API_KEY is not set, `isGeminiAvailable()` returns false and the
 * caller should fall back to the rule-based matcher.
 */

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-1.5-flash";
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export interface GeminiMessage {
  role: "user" | "model";
  content: string;
}

export interface GeminiChatOptions {
  /** Up to ~4 prior turns to keep token usage low. */
  history?: GeminiMessage[];
  /** The latest user message. */
  message: string;
  /** System instruction (acts as the assistant's persona / rules). */
  systemInstruction: string;
  /** Optional: extra context appended to the user message (RAG-style). */
  context?: string;
  /** Optional: tune temperature (0–2, default 0.4 = focused). */
  temperature?: number;
  /** Optional: cap response tokens (default 1024). */
  maxOutputTokens?: number;
}

export function isGeminiAvailable(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

/**
 * Run a single Gemini generateContent call.
 * Returns the model's text response, or throws on error.
 */
export async function geminiChat(opts: GeminiChatOptions): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set");
  }

  const model = DEFAULT_MODEL;
  const url = `${API_BASE}/${model}:generateContent?key=${apiKey}`;

  // Gemini API requires `parts: [{ text: "..." }]` — NOT a top-level `content` field.
  // See: https://ai.google.dev/api/rest/v1beta/GenerateContentRequest
  const toContent = (role: "user" | "model", text: string) => ({
    role,
    parts: [{ text }],
  });

  const contents = [
    ...(opts.history ?? []).map((h) =>
      toContent(h.role === "user" ? "user" : "model", h.content)
    ),
    toContent(
      "user",
      opts.context
        ? `${opts.context}\n\n--- USER MESSAGE ---\n${opts.message}`
        : opts.message
    ),
  ];

  const body = {
    contents,
    systemInstruction: opts.systemInstruction
      ? { parts: [{ text: opts.systemInstruction }] }
      : undefined,
    generationConfig: {
      temperature: opts.temperature ?? 0.4,
      maxOutputTokens: opts.maxOutputTokens ?? 1024,
      topP: 0.95,
    },
    // Gemini 1.5 accepts "BLOCK_NONE", Gemini 2.0+ accepts "OFF".
    // "OFF" is the newer unified value and works on both — use it.
    safetySettings: [
      { category: "HARM_CATEGORY_HARASSMENT", threshold: "OFF" },
      { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "OFF" },
      { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "OFF" },
      { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "OFF" },
    ],
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(
        `Gemini API error ${res.status}: ${errText.slice(0, 200)}`
      );
    }

    const data = await res.json();
    const text: string =
      data?.candidates?.[0]?.content?.parts
        ?.map((p: any) => p?.text ?? "")
        .join("")
        .trim() ?? "";

    if (!text) {
      // Could be a safety block or empty response
      const finishReason = data?.candidates?.[0]?.finishReason;
      throw new Error(
        `Gemini returned no text (finishReason=${finishReason ?? "unknown"})`
      );
    }

    return text;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Quick connectivity check — used by the health endpoint.
 */
export async function geminiPing(): Promise<boolean> {
  if (!isGeminiAvailable()) return false;
  try {
    const text = await geminiChat({
      message: "Reply with the single word: ok",
      systemInstruction: "You are a ping responder.",
      maxOutputTokens: 16,
    });
    return /ok/i.test(text);
  } catch {
    return false;
  }
}
