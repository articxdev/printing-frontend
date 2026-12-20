import { describe, expect, it } from "vitest";

import { currentStep, isProblem, isTerminal, PROBLEM_MESSAGE, statusLabel } from "@/lib/order-status";
import { canStartPayment } from "@/lib/payment";
import { adminRedirectTarget } from "@/lib/admin-guard";
import { modeMatches } from "@/lib/mode";

describe("problem-state copy", () => {
  it("never promises or implies an automatic refund", () => {
    expect(PROBLEM_MESSAGE.toLowerCase()).not.toMatch(/refund/);
    expect(PROBLEM_MESSAGE).toMatch(/contact support/i);
    expect(PROBLEM_MESSAGE).toMatch(/order ID/);
  });

  it("classifies statuses", () => {
    expect(isProblem("FAILED")).toBe(true);
    expect(isProblem("STALE")).toBe(true);
    expect(isProblem("QUEUED")).toBe(false);
    expect(isTerminal("DONE")).toBe(true);
    expect(isTerminal("PAYMENT_PENDING")).toBe(false);
    expect(statusLabel("REFUND_INITIATED")).toBe("Refund in progress");
  });

  it("maps progress to stepper steps", () => {
    expect(currentStep("QUEUED")).toBe("queued");
    expect(currentStep("PRINTING")).toBe("printing");
    expect(currentStep("DONE")).toBe("done");
    expect(currentStep("PAYMENT_PENDING")).toBeNull();
  });
});

describe("payment gating", () => {
  const base = { termsAccepted: true, modeMatches: true, configReady: true };
  it("requires the terms checkbox", () => {
    expect(canStartPayment(base)).toBe(true);
    expect(canStartPayment({ ...base, termsAccepted: false })).toBe(false);
  });
  it("is disabled on a mode mismatch", () => {
    expect(canStartPayment({ ...base, modeMatches: false })).toBe(false);
  });
  it("is disabled while busy or before config loads", () => {
    expect(canStartPayment({ ...base, busy: true })).toBe(false);
    expect(canStartPayment({ ...base, configReady: false })).toBe(false);
  });
  it("matches sandbox<->test and production<->live", () => {
    expect(modeMatches("test", "sandbox")).toBe(true);
    expect(modeMatches("live", "production")).toBe(true);
    expect(modeMatches("test", "production")).toBe(false);
    expect(modeMatches("live", "sandbox")).toBe(false);
  });
});

describe("admin guard", () => {
  it("redirects unauthenticated visits to login with a next parameter", () => {
    expect(adminRedirectTarget("/admin/orders", false, false)).toBe("/admin/login?next=%2Fadmin%2Forders");
  });
  it("does not redirect while loading or when signed in", () => {
    expect(adminRedirectTarget("/admin", true, false)).toBeNull();
    expect(adminRedirectTarget("/admin", false, true)).toBeNull();
  });
});
