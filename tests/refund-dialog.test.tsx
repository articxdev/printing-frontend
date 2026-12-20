import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { RefundDialog } from "@/components/admin/refund-dialog";
import { ToastProvider } from "@/components/ui/toast";
import { api } from "@/lib/api";
import type { OrderDetail } from "@/lib/types";

const detail: OrderDetail = {
  id: "PK123456789",
  kiosk_id: "kiosk-abc",
  status: "FAILED",
  amount_paise: 2500,
  pages: 5,
  pages_selected: 5,
  copies: 1,
  color: false,
  filename: "doc.pdf",
  created_at: "2026-01-01T10:00:00Z",
  paid_at: "2026-01-01T10:05:00Z",
  failure_reason: "paper jam",
  file_present: true,
  page_range: "",
  file_size: 1234,
  cashfree_order_id: "PK123456789",
  cashfree_payment_id: "pay_1",
  terms_accepted_at: "2026-01-01T10:04:00Z",
  expires_at: null,
  file_deleted_at: null,
  refunded_paise: 0,
  events: [],
  refunds: [],
};

vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>();
  return {
    ...actual,
    api: {
      ...actual.api,
      orderDetail: vi.fn(),
      refundOrder: vi.fn(),
    },
  };
});

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={client}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}

describe("RefundDialog", () => {
  it("requires a reason and an explicit confirmation before refunding", async () => {
    const user = userEvent.setup();
    vi.mocked(api.orderDetail).mockResolvedValue(detail);
    vi.mocked(api.refundOrder).mockResolvedValue({
      refund: {
        id: 1,
        refund_id: "refund-1",
        cf_refund_id: "cf-1",
        amount_paise: 2500,
        status: "pending",
        reason: "paper jam",
        error: null,
        initiated_by: "admin@example.com",
        created_at: null,
        updated_at: null,
      },
      order_status: "REFUND_INITIATED",
      message: "Refund submitted.",
    });

    render(<RefundDialog orderId="PK123456789" open onClose={vi.fn()} />, { wrapper });

    // Wait for the order detail to load.
    await screen.findByText("Paid");
    const review = screen.getByRole("button", { name: /review refund/i });
    expect(review).toBeDisabled();

    await user.type(screen.getByLabelText(/reason/i), "paper jam at the kiosk");
    expect(review).toBeEnabled();

    await user.click(review);
    expect(screen.getByText(/this will refund/i)).toBeInTheDocument();
    expect(api.refundOrder).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: /confirm refund/i }));
    await waitFor(() =>
      expect(api.refundOrder).toHaveBeenCalledWith("PK123456789", { reason: "paper jam at the kiosk" }),
    );
  });

  it("rejects a partial amount larger than the refundable amount", async () => {
    const user = userEvent.setup();
    vi.mocked(api.orderDetail).mockResolvedValue(detail);
    render(<RefundDialog orderId="PK123456789" open onClose={vi.fn()} />, { wrapper });

    await screen.findByText("Paid");
    await user.click(screen.getByRole("button", { name: /partial/i }));
    await user.type(screen.getByLabelText(/amount/i), "999");
    await user.type(screen.getByLabelText(/reason/i), "wrong amount");
    expect(screen.getByText(/you can refund at most/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /review refund/i })).toBeDisabled();
  });
});
