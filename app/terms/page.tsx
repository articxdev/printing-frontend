import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of service">
      <p>
        By using the print kiosk you agree to upload only documents you have the right to print. You are responsible for the
        content you print.
      </p>
      <p>
        Files are stored privately, only long enough to print them or resolve a problem, and are then deleted. Uploaded files
        must be PDFs no larger than 20 MB.
      </p>
      <p>
        Payment is taken through our payment provider before printing starts. Printing depends on the kiosk hardware; if it
        fails, contact support with your order ID.
      </p>
      <p>We may pause a kiosk, cancel an order or refuse a document (for example, an unreadable or protected PDF).</p>
    </LegalPage>
  );
}
