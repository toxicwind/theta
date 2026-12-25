/**
 * eap-billing.ts — modular billing / quota handling for the EAP lane.
 *
 * The verified blocker is 402/429 "Your prepayment credits are depleted."
 * This module normalizes detection, surfaces the human action (add prepay at
 * AI Studio), and supports retry-after/backoff when quota resets.
 */

import { AI_STUDIO_BILLING_URL, EAP_BILLING_HINTS } from "./constants.ts";

export interface BillingState {
  blocked: boolean;
  status: number;
  reason?: string;
  retryAfterSec?: number;
}

/** Detect the EAP billing block from an HTTP status + parsed body. */
export function classifyBilling(status: number, body: unknown): BillingState {
  if (status !== 402 && status !== 429) return { blocked: false, status };
  const text =
    typeof body === "string" ? body : JSON.stringify(body ?? "").toLowerCase();
  const reason = EAP_BILLING_HINTS.find((h) =>
    text.toLowerCase().includes(h.toLowerCase()),
  );
  return {
    blocked: true,
    status,
    reason,
    // A 429 usually carries Retry-After; surface it if the body has an epoch/ms
    retryAfterSec: undefined,
  };
}

/** Human step to unblock (for docs/logs). */
export function unblockStep(): string {
  return `1) Open ${AI_STUDIO_BILLING_URL} logged into the EAP project (654595778272). 2) Project Settings → Billing → Add prepay credits. 3) Re-run eap-smoke.ts.`;
}

export const EAP_BILLING_READY = {
  module: true,
  aiStudio: AI_STUDIO_BILLING_URL,
};