/**
 * @estate/opal — PRIVATE Estate EAP provider engine (Gemini Tool Retrieval).
 *
 * This package consolidates the moved-in `ops/gemini-eap` EAP code (clients,
 * auth, billing, docs) into one Greek-named package that is the `google`
 * provider's EAP engine, connected via the rhodochrosite router (:25193) /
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
 */

export * from "./eap-auth.ts";
export * from "./eap-client.ts";
export * from "./eap-billing.ts";

import { eapApiKey, EAP_PROJECT } from "./eap-auth.ts";

/** The router-routed EAP provider identity: kappa-models `google` -> keypool :25109 -> rhodochrosite :25193. */
export const THETA_PROVIDER = {
  name: "opal",
  display: "Estate EAP (Gemini Tool Retrieval)",
  router: process.env.ESTATE_ROUTER ?? "http://127.0.0.1:25193/v1",
  keypool: process.env.GEMINI_EAP_ENDPOINT ?? "http://127.0.0.1:25109/gemini-eap-interactions",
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