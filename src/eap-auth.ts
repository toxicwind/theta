/**
 * eap-auth.ts — typed EAP auth contract for the Gemini Tool Retrieval lane.
 *
 * Verified against live probing (docs/gemini-key-conventions.md + the EAP
 * audit 2026-10): the Interactions API requires BOTH
 *   x-goog-api-key:   $GEMINI_EAP_KEY_N   (project 654595778272, eap=1)
 *   x-goog-user-project: 654595778272
 * Sending only `x-goog-api-key` yields 403 "unregistered callers".
 * The model string must be BARE `gemini-flash-tool-retrieval` — the API
 * rejects a `google/models/` prefix.
 */

export const EAP_PROJECT = Number(
  process.env.GEMINI_EAP_PROJECT ?? 654595778272,
);
export const EAP_MODEL = "gemini-flash-tool-retrieval";

/** Pick the next live EAP key (GEMINI_EAP_KEY_1..6) that is present. */
export function eapApiKey(pick?: number): string | undefined {
  if (pick && process.env[`GEMINI_EAP_KEY_${pick}`])
    return process.env[`GEMINI_EAP_KEY_${pick}`]!;
  for (let i = 1; i <= 6; i++) {
    const v = process.env[`GEMINI_EAP_KEY_${i}`];
    if (v) return v;
  }
  return process.env.GEMINI_EAP_API_KEY;
}

export interface EapAuth {
  "x-goog-api-key": string;
  "x-goog-user-project": string;
  authorization?: string; // optional bearer bridge for the OpenAI-compat keypool
}

/** Build the verified EAP auth headers for a request. */
export function eapHeaders(apiKey = eapApiKey()): Record<string, string> {
  const h: Record<string, string> = {
    "x-goog-api-key": apiKey ?? "",
    "x-goog-user-project": String(EAP_PROJECT),
  };
  if (apiKey) h.authorization = `Bearer ${apiKey}`;
  return h;
}

export const EAP_AUTH_READY = {
  module: true,
  model: EAP_MODEL,
  project: EAP_PROJECT,
};
