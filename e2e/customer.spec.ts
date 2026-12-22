import { expect, test } from "@playwright/test";

import { samplePdf } from "./pdf";

// End-to-end against a deployed preview. It stops at the payment step on
// purpose: the Cashfree popup is never automated.
//
//   E2E_BASE_URL=https://preview.example.com E2E_KIOSK_ID=kiosk-abc123 npx playwright test
const kioskId = process.env.E2E_KIOSK_ID;

test.describe("customer flow", () => {
  test.skip(!kioskId, "Set E2E_BASE_URL and E2E_KIOSK_ID to run against a deployed preview");

  test("upload, choose options, verify the quote, stop at payment", async ({ page }) => {
    await page.goto(`/machine/${kioskId}`);

    await expect(page.getByRole("heading", { name: /upload your pdf/i })).toBeVisible();
    await page.getByLabel(/choose a pdf/i).setInputFiles({
      name: "playwright-test.pdf",
      mimeType: "application/pdf",
      buffer: samplePdf(),
    });
    await page.getByRole("button", { name: /^continue$/i }).click();

    await expect(page.getByRole("heading", { name: /print options/i })).toBeVisible({ timeout: 45_000 });
    await expect(page.getByText(/total/i)).toBeVisible();

    await page.getByRole("button", { name: /continue to payment/i }).click();

    await expect(page.getByRole("heading", { name: /review and pay/i })).toBeVisible();
    await expect(page.getByRole("checkbox")).toBeVisible();
    await expect(page.getByRole("button", { name: /^pay/i })).toBeVisible();
    // Stop here: paying happens manually in Cashfree's sandbox.
  });
});
