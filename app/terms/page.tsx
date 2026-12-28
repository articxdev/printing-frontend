import { LegalPage } from "@/components/legal-page";

export const metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      subtitle="The rules for using CtrlP print kiosks."
      activeHref="/terms"
      sections={[
        {
          number: "01",
          heading: "Using the service",
          body: (
            <p>
              By uploading a document and paying for a print at a CtrlP kiosk, you agree to these terms. You may only upload
              files you have the right to print, and you are responsible for their content.
            </p>
          ),
        },
        {
          number: "02",
          heading: "Accepted files",
          body: (
            <>
              <p>Uploads must be PDF files no larger than 20 MB and within the page limit shown on the kiosk page.</p>
              <p>
                Unreadable, corrupted or password-protected PDFs are rejected. When a file fails validation, it is deleted and
                the order is cancelled.
              </p>
            </>
          ),
        },
        {
          number: "03",
          heading: "Payment and printing",
          body: (
            <>
              <p>Payment is collected through our payment provider before an order enters the print queue.</p>
              <p>
                Printing depends on kiosk hardware and consumables. If a print fails, your order appears for staff review and
                you should contact support with your order ID — see the <a href="/refund" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-4">Refund policy</a>.
              </p>
            </>
          ),
        },
        {
          number: "04",
          heading: "Availability and cancellations",
          body: (
            <p>
              We may pause a kiosk, cancel an order or refuse a document when a printer is unavailable, a queue is full or a
              file violates these terms. Unpaid orders expire automatically and are never charged.
            </p>
          ),
        },
      ]}
    />
  );
}
