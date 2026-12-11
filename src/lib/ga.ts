/**
 * Google Analytics events, sent from the browser. Does nothing when gtag hasn't
 * loaded (ad blockers, server render), so callers never need to check.
 *
 * sign_up and purchase are GA's recommended event names; mark them as key
 * events in GA (Admin → Events) so they show up as conversions.
 */
export function trackGaEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", name, params);
}

/**
 * /api/auth/verify reports `created: true` on the one call that saves a new
 * account (after the email is verified), so sign_up fires once per account.
 */
export function trackSignUpIfNew(data: { created?: boolean; signUpMethod?: string }) {
  if (data.created) trackGaEvent("sign_up", { method: data.signUpMethod ?? "unknown" });
}
