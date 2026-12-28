import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Refund policy" };

export default function RefundPage() {
  return (
    <LegalPage
      title="Refund policy"
      subtitle="How print problems are reviewed and resolved."
      activeHref="/refund"
      calloutTone="clay"
      callout={
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">Important</p>
          <p className="font-display text-xl font-semibold tracking-[-0.02em]">There is no automatic refund.</p>
          <p className="text-clay-800">
            If printing fails, keep your order ID and contact support. A member of staff reviews the order and decides whether
            a refund is appropriate.
          </p>
        </div>
      }
      sections={[
        {
          number: "01",
          heading: "Reporting a problem",
          body: (
            <p>
              On your order page, a problem state will tell you to contact support with your order ID. Use the copy button on
              the order page and include the support contact shown there so staff can find your order quickly.
            </p>
          ),
        },
        {
          number: "02",
          heading: "Staff review",
          body: (
            <p>
              A member of staff checks the print status, the printer state and the order history. Refunds are started manually
              only after that review; the system never issues a refund on its own.
            </p>
          ),
        },
        {
          number: "03",
          heading: "How refunds are sent",
          body: (
            <>
              <p>
                If approved, the refund goes back to your original payment method through our payment provider. It can take
                several business days to appear in your account.
              </p>
              <p>The order page shows when a refund has been initiated and when it has been completed.</p>
            </>
          ),
        },
        {
          number: "04",
          heading: "When refunds are not available",
          body: (
            <p>
              Orders that printed successfully are not refunded. Unpaid orders expire on their own and no money is taken.
            </p>
          ),
        },
      ]}
    />
  );
}
