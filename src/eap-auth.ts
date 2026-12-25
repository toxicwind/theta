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

export { EAP_PROJECT, EAP_MODEL } from "./constants.ts";
import { EAP_MODEL as EAP_MODEL_LOCAL, EAP_PROJECT as EAP_PROJECT_LOCAL } from "./constants.ts";

/**
 * Pick the next live EAP key that is USABLE. The Interactions API needs a
 * STANDARD `AIzaSy`-prefixed key; the migrated `AQ.` access-token keys are
 * rejected with `ACCESS_TOKEN_TYPE_UNSUPPORTED` on generativelanguage. So we
 * prefer an `AIzaSy` key from the pool before ever using an `AQ.` key.
 */
export function eapApiKey(pick?: number): string | undefined {
  // Keyring SSOT gap-fill (AGENTS Rule 3, mirrors keypool config.ts): the
  // keyring holds GEMINI_EAP_KEY_1..6; process env rarely has them outside
  // keypool. Shell out to `kryptos env` once, cache, never log values.
  let ringEnv: Record<string, string> | undefined;
  const loadRing = (): Record<string, string> => {
    if (ringEnv) return ringEnv;
    ringEnv = {};
    try {
      const proc = Bun.spawnSync(["kryptos", "env"], { stdout: "pipe", stderr: "ignore" });
      if (proc.exitCode === 0) {
        for (const line of new TextDecoder().decode(proc.stdout).split("\n")) {
          const m = line.match(/^([A-Z0-9_]+)='(.*)'$/);
          if (m) ringEnv[m[1]!] = m[2]!;
        }
      }
    } catch {
      /* keyring unavailable — env-only */
    }
    return ringEnv;
  };
  const isStandard = (k: string | undefined) =>
    !!k && (k.startsWith("AIza") || !k.startsWith("AQ"));
  if (pick) {
    const v = process.env[`GEMINI_EAP_KEY_${pick}`] ?? loadRing()[`GEMINI_EAP_KEY_${pick}`];
    if (v) return v;
  }
  const all = [];
  for (let i = 1; i <= 6; i++) {
    const v = process.env[`GEMINI_EAP_KEY_${i}`] ?? loadRing()[`GEMINI_EAP_KEY_${i}`];
    if (v) all.push(v);
  }
  const fallback = process.env.GEMINI_EAP_API_KEY ?? loadRing().GEMINI_EAP_API_KEY;
  if (fallback) all.push(fallback);
  return all.find(isStandard) ?? all[0] ?? undefined;
}

export interface EapAuth {
  "x-goog-api-key": string;
  "x-goog-user-project": string;
}

/**
 * Build the VERIFIED EAP auth headers for a request. The Interactions API
 * (verified live + the EAP contract) accepts a STANDARD `AIzaSy` API key sent
 * ONLY as `x-goog-api-key` + `x-goog-user-project`. It does NOT want a Bearer
 * auth header — and the migrated `AQ.` access-token keys are REJECTED with
 * `ACCESS_TOKEN_TYPE_UNSUPPORTED` on generativelanguage.googleapis.com, so a
 * standard `AIzaSy` key is required. No `authorization` header.
 */
export function eapHeaders(apiKey = eapApiKey()): Record<string, string> {
  return {
    "x-goog-api-key": apiKey ?? "",
    "x-goog-user-project": String(EAP_PROJECT_LOCAL),
  };
}

export const EAP_AUTH_READY = {
  module: true,
  model: EAP_MODEL_LOCAL,
  project: EAP_PROJECT_LOCAL,
};
