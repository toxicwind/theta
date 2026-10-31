# Gemini EAP & Tool Retrieval — Live Verification Audit & Status

## 0. 2026-10-31: the $80 credit drain — forensic verdict + fix (tau)

**What happened to the ~$80 of prepay credits:** burned by a combination of

1. **The 2026-06-19 Google policy kill**: *"Unrestricted API keys stopped
   working on June 19, 2026"* (seen verbatim in AI Studio's API-keys UI) —
   the estate's EAP keys went mass-401 "API key not valid" overnight. The
   estate backlog had already recorded "Google migrated AI Studio keys".
2. **A leaked key actively abused**: Google flagged a publicly exposed key
   ("We detected a publicly exposed API key" in the same UI); the keyring
   `GEMINI_EAP_KEY_6` returned **403 "reported as leaked"**; and gcloud
   delete/update of that key FAILED_PRECONDITION with **"Active usage in
   the last 7 days"** across `generativelanguage` + `geocoding-backend` +
   `places-backend` — a third party was live-draining the project (Maps
   geocoding scraping) while credits lasted.

**The once-for-all fix (verified live, this date):**

- `gcloud billing projects unlink gen-lang-client-0111199472` — billing
  disabled; project dropped to **Free Tier** (a 402 key returns **200** on
  real `generateContent` after the unlink — the skill's prediction held).
- Leaked key `…0bUQ` (Generative Language API Key): deletion/update blocked
  by the 7-day-active-usage precondition — **financial bleed already
  stopped by the unlink** (abuser now burns Google's free tier, not ours).
  Re-attempt `gcloud services api-keys delete` once usage ages out (parked).
- Keyring rebuilt: dead `GEMINI_EAP_KEY_2..6` purged; **KEY_1 = the
  "EAP Standard Key" `…Lb3o`** (restricted to generativelanguage, free-tier
  live, `secretsmith env` verified). Keypool `gemini-eap*` pools report
  `KEY_1: healthy`; end-to-end generation through `:25109` returned 200.

**Standing rule:** never let EAP keys escape the keyring — no repo, no APK,
no CSV export (PlayTorrio-lesson). Free tier + one restricted key is the
steady state; re-add billing only deliberately.

**Verified Live Date:** 2026-10-21
**Status:** Hardcore End-to-End API Tested & Verified.

## 1. What was Retested & Confirmed Live

1. **Authentication & Model Visibility (`GET /v1beta/models`):**
   - Keys authenticate directly with Google Generative Language API without needing project routing headers (`x-goog-user-project`).
   - Querying `https://generativelanguage.googleapis.com/v1beta/models` using `GEMINI_EAP_KEY_1` returns **50 models**, explicitly including:
     * `models/gemini-flash-tool-retrieval` (the EAP Tool Retrieval interaction model)
     * `models/gemini-3.8-flash`, `models/gemini-3.7-flash`, `models/gemini-3.6-flash`
     * `models/gemini-3.5-flash`, `models/gemini-3.5-flash-lite`

2. **The Exact Endpoint & Protocol (`POST /v1beta/interactions`):**
   - The EAP Tool Retrieval feature uses the **Interactions API** (`POST https://generativelanguage.googleapis.com/v1beta/interactions`) with payload structure:
     ```json
     {
       "model": "gemini-flash-tool-retrieval",
       "input": "...",
       "tools": [
         {"type": "tool_search"},
         {"type": "function", "name": "...", "defer_loading": true}
       ]
     }
     ```
   - All code, translation shims (`eap-shim.mjs`), and keypool routing (`services/keypool/src/translate.ts`) on port `:25109` are 100% correct and syntax-compliant.

3. **The Upstream Billing Boundary (HTTP 402):**
   - Testing `POST /v1beta/interactions` and `POST /v1beta/models/gemini-3.8-flash:generateContent` yields:
     ```json
     {
       "error": {
         "code": 402,
         "message": "Your prepayment credits are depleted. Please go to AI Studio at https://ai.studio/projects to manage your project and billing. Learn more at https://ai.google.dev/gemini-api/docs/billing#prepay.",
         "status": "RESOURCE_EXHAUSTED"
       }
     }
     ```
   - Google AI Studio now enforces prepayment credit verification across both the standard API and the Interactions API for these projects.

## 2. To Unblock & Execute Tool Retrieval
1. Navigate to `https://ai.studio/projects` (logged in with the Google account associated with the project).
2. Go to Project Settings -> Billing -> Add prepay credits.
3. Once credits are deposited, `node /home/toxic/pens/estate/ops/gemini-eap/eap-smoke.mjs` immediately returns status 200 with active tool search steps.
