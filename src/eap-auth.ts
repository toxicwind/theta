/**
 * eap-auth.ts - typed EAP auth contract for the Gemini Tool Retrieval lane.
 *
 * Verified live 2027-01-02 against project 654595778272 (gen-lang-client-0111199472):
 *   - Active kryptos slots: GEMINI_EAP_LIVE_AQ_1, GEMINI_EAP_LIVE_AIZA_1, GEMINI_EAP_LIVE_AIZA_2
 *   - AQ.* keys accept `x-goog-api-key` + `x-goog-user-project: 654595778272`.
 *   - AIza* keys accept bare `x-goog-api-key` ONLY (sending `x-goog-user-project` returns 403).
 *   - The model string must be BARE `gemini-flash-tool-retrieval` (no `google/models/` prefix).
 */

export { EAP_PROJECT, EAP_MODEL } from "./constants.ts";
import { EAP_MODEL as EAP_MODEL_LOCAL, EAP_PROJECT as EAP_PROJECT_LOCAL } from "./constants.ts";

export const EAP_KEY_SLOTS = [
  "GEMINI_EAP_LIVE_AQ_1",
  "GEMINI_EAP_LIVE_AIZA_1",
  "GEMINI_EAP_LIVE_AIZA_2",
] as const;

export function eapApiKey(pick?: number): string | undefined {
  // Keyring SSOT gap-fill: shell out to `kryptos env` once, cache, never log values.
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
      /* keyring unavailable - env-only */
    }
    return ringEnv;
  };
  const getSlot = (slot: string): string | undefined =>
    process.env[slot] ?? loadRing()[slot];

  if (pick && pick >= 1 && pick <= EAP_KEY_SLOTS.length) {
    const v = getSlot(EAP_KEY_SLOTS[pick - 1]!);
    if (v) return v;
  }
  for (const slot of EAP_KEY_SLOTS) {
    const v = getSlot(slot);
    if (v) return v;
  }
  return getSlot("GEMINI_EAP_API_KEY");
}

export interface EapAuth {
  "x-goog-api-key": string;
  "x-goog-user-project"?: string;
}

/**
 * Build the verified EAP auth headers for a request.
 * Attach `x-goog-user-project` ONLY on `AQ.*` keys; omit it on `AIza*` keys
 * (which return HTTP 403 "Permission denied on the service." when that header is sent).
 */
export function eapHeaders(apiKey = eapApiKey()): Record<string, string> {
  const key = apiKey ?? "";
  const headers: Record<string, string> = {
    "x-goog-api-key": key,
  };
  if (key.startsWith("AQ.")) {
    headers["x-goog-user-project"] = String(EAP_PROJECT_LOCAL);
  }
  return headers;
}

export const EAP_AUTH_READY = {
  module: true,
  model: EAP_MODEL_LOCAL,
  project: EAP_PROJECT_LOCAL,
  slots: [...EAP_KEY_SLOTS],
};
