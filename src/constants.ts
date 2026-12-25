/**
 * eap-constants.ts — CONSOLIDATED single source of truth for Gemini Tool Retrieval EAP.
 *
 * ALL external references to EAP endpoints, models, keys MUST import from here.
 * No hardcoded URLs, model names, or project IDs anywhere else.
 *
 * CONFIDENTIAL: EAP (Gemini Tool Retrieval EAP) material. Keep this repo
 * PRIVATE; do not share, push to a public remote, or discuss the scheme.
 */

export const EAP_PROJECT = Number(
  process.env.GEMINI_EAP_PROJECT ?? 654595778272,
);
export const EAP_MODEL = "gemini-flash-tool-retrieval";
export const EAP_MODEL_WIRE = `models/${EAP_MODEL}`;

export const KEYPOOL_ENDPOINT =
  process.env.GEMINI_EAP_ENDPOINT ??
  "http://127.0.0.1:25109/gemini-eap-interactions/v1/chat/completions";

export const GEMINI_INTERACTIONS =
  "https://generativelanguage.googleapis.com/v1beta/interactions";

export const EAP_KEYPOOL_BASE = "http://127.0.0.1:25109/gemini-eap-interactions";

export const EAP_PROVIDER_DISPLAY = "Pens EAP (Gemini Tool Retrieval)";
export const EAP_PROVIDER_NAME = "opal";
export const EAP_PROVIDER_ROUTER = process.env.PENS_ROUTER ?? "http://127.0.0.1:25193/v1";
export const EAP_PROVIDER_KEYPOOL = process.env.GEMINI_EAP_ENDPOINT ?? "http://127.0.0.1:25109/gemini-eap-interactions";

export const EAP_HEADERS = {
  apiKeyHeader: "x-goog-api-key",
  userProjectHeader: "x-goog-user-project",
} as const;

export const EAP_KEY_PREFIXES = {
  standard: "AIza",
  migrated: "AQ.",
} as const;

export const EAP_BILLING_HINTS = [
  "prepayment",
  "prepay",
  "credits are depleted",
  "RESOURCE_EXHAUSTED",
  "billing",
  "quota",
] as const;

export const AI_STUDIO_BILLING_URL = "https://ai.studio/projects";

export const DEFAULT_EAP_TOOLS = [
  { type: "tool_search" as const },
  {
    type: "function" as const,
    name: "convert_currency",
    description: "Convert an amount between currencies.",
    defer_loading: true,
    parameters: {
      type: "object",
      properties: { amount: { type: "number" }, to: { type: "string" } },
      required: ["amount", "to"],
    },
  },
] as const;

export const EAP_STEP_TYPES = [
  "tool_search_call",
  "tool_search_result",
  "mcp_server_tool_call",
  "mcp_server_tool_result",
  "function_call",
] as const;

export const GEMINI_EAP_KEY_COUNT = 6;
export const GEMINI_EAP_KEY_PREFIX = "GEMINI_EAP_KEY_";
export const GEMINI_EAP_API_KEY = "GEMINI_EAP_API_KEY";

export const EAP_READY = {
  module: true,
  provider: EAP_PROVIDER_NAME,
  model: EAP_MODEL,
  project: EAP_PROJECT,
  keypool: KEYPOOL_ENDPOINT,
  router: EAP_PROVIDER_ROUTER,
} as const;