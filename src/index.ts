/**
 * @Pens/opal — PRIVATE Pens EAP provider engine (Gemini Tool Retrieval).
 *
 * This package consolidates the moved-in `ops/gemini-eap` EAP code (clients,
 * auth, billing, docs) into one Greek-named package that is the `google`
 * provider's EAP engine, connected via the mimetite router (:25193) /
 * keypool (:25109).
 *
 * CONFIDENTIAL: EAP (Gemini Tool Retrieval EAP) material. Keep this repo
 * PRIVATE; do not share, push to a public remote, or discuss the scheme.
 *
 * Contract (verified 2026-10-21 + confirmed against the official EAP REST
 * doc tab https://ai.google.dev/gemini-api/docs/eap/tool-retrieval/tool-retrieval#rest):
 *   POST https://generativelanguage.googleapis.com/v1beta/interactions
 *   headers: x-goog-api-key: $GEMINI_EAP_KEY_N, x-goog-user-project: 654595778272
 *   body:    { model: "gemini-flash-tool-retrieval", input, tools[{tool_search} + defer_loading] }
 *   response:{ id, status, steps[] }  // {type:tool_search_call|tool_search_result|mcp_server_tool_call|function_call}
 *   NOTE: only the Interactions API supports tool retrieval (generateContent does not).
 *   server-side + client-side tool_search are mutually exclusive; defer_loading
 *   REQUIRES a {"type":"tool_search"} in the same request.
 *
 * SINGLE SOURCE OF TRUTH: All EAP constants, endpoints, and configuration live
 * in this package. External code MUST import from @geode/opal, never hardcode.
 */

export * from "./eap-auth.ts";
export * from "./eap-client.ts";
export * from "./eap-billing.ts";
export * from "./constants.ts";

import { eapApiKey } from "./eap-auth.ts";
import { EAP_PROJECT, EAP_MODEL, EAP_PROVIDER_NAME, EAP_PROVIDER_DISPLAY, EAP_PROVIDER_ROUTER, KEYPOOL_ENDPOINT } from "./constants.ts";

/** The router-routed EAP provider identity: kappa-models `google` -> keypool :25109 -> mimetite :25193. */
export const THETA_PROVIDER = {
  name: EAP_PROVIDER_NAME,
  display: EAP_PROVIDER_DISPLAY,
  router: EAP_PROVIDER_ROUTER,
  keypool: KEYPOOL_ENDPOINT,
  project: EAP_PROJECT,
  key: eapApiKey() ? "present" : "MISSING",
} as const;

/** Steps the EAP Interactions response can carry (per the REST doc). */
export type EapStepType =
  | "tool_search_call"
  | "tool_search_result"
  | "mcp_server_tool_call"
  | "mcp_server_tool_result"
  | "function_call";

export interface EapStep {
  type: EapStepType;
  id?: string;
  name?: string;
  server_name?: string;
  arguments?: unknown;
  call_id?: string;
  result?: unknown;
}

export interface EapInteraction {
  id: string;
  status: string;
  steps: EapStep[];
}

export const THETA_READY = { module: true, provider: THETA_PROVIDER };