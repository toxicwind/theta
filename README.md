# @estate/theta — PRIVATE Estate EAP (Gemini Tool Retrieval) provider engine

> **CONFIDENTIAL / PRIVATE.** This package is the estate's **EAP** (Gemini Tool
> Retrieval EAP) integration. The scheme is confidential and this repository
> **must remain private** — never push to a public remote, never share the
> protocol details or the project key id (`654595778272`).
> Per the official EAP doc: *"This page is confidential. Do not share or discuss
> until authorized."*

## What this is

The consolidated home for the estate's Gemini **EAP / gemini-flash-tool-retrieval**
Integration API code. It is the `google` provider's EAP engine, **connected via
hodos** (`:25193`) / the keypool (`:25109`) — consumers reach it through the
router, not directly.

## Wired-up contract (verified live 2026-10-21 + confirmed against the official EAP REST doc)

- **Endpoint:** `POST https://generativelanguage.googleapis.com/v1beta/interactions`
- **Headers:** `x-goog-api-key: $GEMINI_EAP_KEY_N` **plus** `x-goog-user-project: 654595778272`
  (without the project header, metered calls return 403 "unregistered callers").
- **Model:** `gemini-flash-tool-retrieval` (bare — the API rejects a `google/` prefix).
- **Body:** `{ model, input, tools: [{"type":"tool_search"}, {function, defer_loading:true}, ...] }`
- **Response:** `{ id, status, steps[] }` where steps are
  `tool_search_call` / `tool_search_result` / `mcp_server_tool_call` / `function_call`.
- Only the **Interactions API** supports tool retrieval (`generateContent` does not).
- `defer_loading` REQUIRES a `{"type":"tool_search"}` in the same request (else 400).
- server-side + client-side `tool_search` are mutually exclusive.

## Layout

| Path | What |
|---|---|
| `src/index.ts` | Package entry; re-exports the client/auth/billing; `THETA_PROVIDER` (hodos identity). |
| `src/eap-auth.ts` | Verified auth contract (`x-goog-api-key` + `x-goog-user-project`, bare model). |
| `src/eap-client.ts` | Typed interactions client (`eapToolRetrieval`, `probe`), billing 402/429 aware. |
| `src/eap-billing.ts` | Prepay/quota detection + the AI Studio unblock step. |
| `src/eap-shim.mjs` | Minimal keypool-bridge shim (OpenAI → interactions). |
| `src/eap-smoke.ts`/`.mjs` | Typed smoke (exit 0 / billing-blocked / error). |
| `src/tools/payload_builder.py` | **Full tool-use builder**: pulls ALL live gatehouse MCP tools, converts each to a Gemini `function` with `defer_loading:true`, injects the MCP calling system prompt, adds `tool_search`. |
| `src/tools/eap_code_hunt.md` | The full EAP code hunt / protocol audit (incl. the OpenAI Responses `tool_search` overlap). |
| `src/*.md` | `gemini-tool-retrieval*` + `gemini-key-conventions` reference docs (moved in). |

## Connected via hodos

- kappa-models `google` provider routes to `http://127.0.0.1:25109/gemini-eap-interactions`.
- The keypool (`:25109`) is the EAP wire bridge; hodos (`:25193`) is the model router.
- theta is the engine behind that `google`/EAP provider; callers use theta through the router.

## Run it

```bash
bun src/eap-smoke.ts          # typed probe/probe + billing-block detection
python3 src/tools/payload_builder.py "your input"   # full gatehouse-MCP tool-use payload
```

## Drop-in TODOs (embedded refs NOT moved, should import from theta)

- **`services/keypool/src/translate.ts`** (and `keypool/translate.py`) — the EAP wire
  translate (`OpenAiToInteractions` / `interactionsToOpenai`) is **physically embedded** in
  the keypool; it should be refactored to import the theta client. `services/keypool/test/translate.test.ts`
  + `tests/openfang-eap-pipeline.test.ts` cover it.
- **`ops/provider-endpoints/provider-endpoints.json`** — the `google` endpoint entry
  (`502 missing` when the keypool EAP route is down) should reference theta.
- **`config/kappa/kappa-models.json`** — `google` provider `baseUrl` stays the keypool.

## Billing status (EAP prepay)

Google enforces prepay credit verification on both the standard API and the
Interactions API. **402 "prepayment credits are depleted"** clears only after
funding prepay at `https://ai.studio/projects` (Project Settings → Billing → Add
prepay credits). The billing account was relinked from the CLOSED `008610…` to the
OPEN `Main` (`01D908-94C4CD-F167FF`) on 2026-10-22; once prepay is funded,
`eap-smoke.ts` returns 200 with live tool-search steps.

## Confidentiality

EAP is a confidential Google program. Keep this repo private, no public remotes,
no screenshots/notes with the scheme on public surfaces.