/**
 * eap-smoke.ts — typed smoke run for the EAP lane (replaces eap-smoke.mjs).
 * Exits 0 = ok, 2 = billingBlocked (prepay depleted), 1 = other failure.
 */

import { probe } from "./eap-client.ts";
import { eapApiKey, EAP_MODEL, EAP_PROJECT } from "./eap-auth.ts";

const res = await probe({ direct: false });

console.log(
  `EAP smoke  model=${res.model} project=${res.project} key=${res.key} status=${res.status} ok=${res.ok} billing=${res.billingBlocked} ms=${res.ms}`,
);
console.log("EAP smoke  body:", res.body);

if (res.billingBlocked) {
  console.log(
    "EAP smoke  → BLOCKED on prepayment credits (add prepay at https://ai.studio/projects), re-run after top-up.",
  );
  process.exit(2);
}
if (!res.ok) {
  console.log(`EAP smoke  → HTTP ${res.status}`);
  process.exit(1);
}
process.exit(0);
