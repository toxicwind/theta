/**
 * eap-client.ts — typed modular client for Gemini EAP Tool Retrieval.
 *
 * Consolidates the working eap-shim.mjs into a typed TS module that honors the
 * verified contract (eap-auth.ts): x-goog-api-key + x-goog-user-project headers,
 * bare `gemini-flash-tool-retrieval` model, and 402/429 prepayment handling.
 *
 * Direct Gemini path:   POST https://generativelanguage.googleapis.com/v1beta/interactions
 * Keypool bridge path:  POST {KEYPOOL}/gemini-eap-interactions/v1/chat/completions
 */

import { eapHeaders, eapApiKey, EAP_MODEL, EAP_PROJECT } from "./eap-auth.ts";

export interface ToolDef {
  type: "tool_search" | "function" | "mcp_server";
  name?: string;
  description?: string;
  defer_loading?: boolean;
  parameters?: Record<string, unknown>;
  url?: string;
}

export interface EapClientOpts {
  apiKey?: string;
  endpoint?: string;
  direct?: boolean; // true = hit Gemini directly (v1beta/interactions), false = keypool
  model?: string;
  tools?: ToolDef[];
  timeoutMs?: number;
  previousInteractionId?: string;
  input?: string;
}

export const DEFAULT_TOOLS: ToolDef[] = [
  { type: "tool_search" },
  {
    type: "function",
    name: "convert_currency",
    description: "Convert an amount between currencies.",
    defer_loading: true,
    parameters: {
      type: "object",
      properties: { amount: { type: "number" }, to: { type: "string" } },
      required: ["amount", "to"],
    },
  },
];

const KEYPOOL_ENDPOINT =
  process.env.GEMINI_EAP_ENDPOINT ??
  "http://127.0.0.1:25109/gemini-eap-interactions/v1/chat/completions";
const GEMINI_INTERACTIONS =
  "https://generativelanguage.googleapis.com/v1beta/interactions";

export interface EapResult {
  status: number;
  ok: boolean;
  body: unknown;
  billingBlocked: boolean; // 402/429 prepayment depleted
  ms: number;
}

/** One tool-retrieval interaction with the verified EAP contract. */
export async function eapToolRetrieval(
  opts: EapClientOpts = {},
): Promise<EapResult> {
  const t0 = performance.now();
  const apiKey = opts.apiKey ?? eapApiKey();
  const model = opts.model ?? (opts.direct ? EAP_MODEL : `google/${EAP_MODEL}`);
  const tools = opts.tools ?? DEFAULT_TOOLS;
  const endpoint = opts.direct
    ? GEMINI_INTERACTIONS
    : (opts.endpoint ?? KEYPOOL_ENDPOINT);

  const payload = opts.direct
    ? { model, input: opts.input ?? "(internal)", tools }
    : {
        model,
        messages: [{ role: "user", content: opts.input ?? "(internal EAP probe)" }],
        tools,
      };

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 10_000);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json", ...eapHeaders(apiKey) },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    const text = await res.text();
    let body: unknown = text;
    try {
      body = JSON.parse(text);
    } catch {
      /* keep raw text */
    }
    const billingBlocked = res.status === 402 || res.status === 429;
    return {
      status: res.status,
      ok: res.ok,
      body,
      billingBlocked,
      ms: Math.round(performance.now() - t0),
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Probe readiness (like eap-smoke) but typed + auth-correct. */
export async function probe(opts: EapClientOpts = {}) {
  const r = await eapToolRetrieval({ ...opts, input: "hi" });
  return {
    ok: r.ok,
    status: r.status,
    billingBlocked: r.billingBlocked,
    key: eapApiKey() ? "present" : "MISSING",
    project: EAP_PROJECT,
    model: opts.model ?? (opts.direct ? EAP_MODEL : `google/${EAP_MODEL}`),
    ms: r.ms,
    body:
      typeof r.body === "object"
        ? JSON.stringify(r.body).slice(0, 160)
        : String(r.body).slice(0, 160),
  };
}

export const EAP_CLIENT_READY = {
  module: true,
  model: EAP_MODEL,
  keypool: KEYPOOL_ENDPOINT,
};
