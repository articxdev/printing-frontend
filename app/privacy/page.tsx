import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      subtitle="What we collect and how long we keep it."
      activeHref="/privacy"
      sections={[
        {
          number: "01",
          heading: "What we collect",
          body: (
            <p>
              We collect the PDF you upload, the options you choose (copies, colour, page range), an order ID, and basic
              technical data needed to run the service, such as your IP address for rate limiting and abuse prevention.
            </p>
          ),
        },
        {
          number: "02",
          heading: "How your file is stored",
          body: (
            <>
              <p>
                Your file is kept in a private storage bucket. It is never public, and nobody browses uploaded documents. The
                kiosk downloads it only to print your order.
              </p>
              <p>
                Your file is deleted when the order is completed, expired, cancelled or refunded, or within our retention
                limits while an issue is being resolved.
              </p>
            </>
          ),
        },
        {
          number: "03",
          heading: "Payment information",
          body: (
            <p>
              Payments are handled by our payment provider. We never see or store your card number, UPI PIN or other payment
              credentials — only the payment status and reference IDs.
            </p>
          ),
        },
        {
          number: "04",
          heading: "Questions and requests",
          body: (
            <p>
              We use a browser cookie to remember your orders for 30 days so you can find them under{" "}
              <a href="/history" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4">My orders</a>{" "}
              without creating an account. Clearing cookies removes that link.
            </p>
          ),
        },
      ]}
    />
  );
}
