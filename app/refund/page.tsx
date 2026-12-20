import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Refund policy" };

export default function RefundPage() {
  return (
    <LegalPage title="Refund policy">
      <p>
        <strong>There is no automatic refund.</strong> If something goes wrong with your print, keep your order ID and contact
        support. A member of staff reviews the order and decides whether a refund is appropriate.
      </p>
      <p>
        If a refund is approved, it is sent back to your original payment method through our payment provider. It can take
        several business days to appear.
      </p>
      <p>Orders that were printed successfully are not refunded. Unpaid orders expire on their own and are never charged.</p>
    </LegalPage>
  );
}
