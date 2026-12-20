import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy">
      <p>
        We collect the file you upload, the print options you choose, an order ID and basic technical data needed to run the
        service (for example, your IP address for rate limiting and abuse prevention).
      </p>
      <p>
        Your file is stored in a private bucket and deleted when the order is completed, expired, cancelled or refunded, or
        within the retention limits described in our operations policy. Nobody browses your file; the kiosk agent downloads it
        only to print it.
      </p>
      <p>Payment details are handled by our payment provider. We never see your card or UPI credentials.</p>
      <p>Contact support if you want an order looked at or removed.</p>
    </LegalPage>
  );
}
