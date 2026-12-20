export const PAYMENT_BLOCKED_MESSAGE = "Payment is disabled until the deployment settings match.";

/** Single place that decides whether the Pay button may start a payment. */
export function canStartPayment(input: {
  termsAccepted: boolean;
  modeMatches: boolean;
  configReady: boolean;
  busy?: boolean;
}): boolean {
  const { termsAccepted, modeMatches, configReady, busy = false } = input;
  return termsAccepted && modeMatches && configReady && !busy;
}
