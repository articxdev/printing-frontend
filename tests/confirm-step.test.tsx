import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { ConfirmStep } from "@/components/customer/confirm-step";

const push = vi.fn();
const pay = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/app/providers", () => ({
  useAppConfig: () => ({
    paymentMode: "test",
    supportContact: "help@example.com",
    config: { payment_mode: "test", support_contact: "help@example.com" },
    isLoading: false,
    error: null,
  }),
}));
vi.mock("@/lib/cashfree", () => ({ openCashfreeCheckout: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>();
  return { ...actual, api: { ...actual.api, pay: (...args: unknown[]) => pay(...args) } };
});

const quote = { copies: 2, color: false, pageRange: "", pagesSelected: 2, amountPaise: 400 };

describe("ConfirmStep", () => {
  it("gates the Pay button behind the terms checkbox", async () => {
    const user = userEvent.setup();
    render(<ConfirmStep order={{ orderId: "PK123456789", token: "tok-1234567890" }} quote={quote} filename="doc.pdf" pages={2} onBack={vi.fn()} />);

    const payButton = screen.getByRole("button", { name: /pay/i });
    expect(payButton).toBeDisabled();

    await user.click(screen.getByRole("checkbox"));
    expect(payButton).toBeEnabled();

    pay.mockResolvedValueOnce({ payment_session_id: "session-1" });
    await user.click(payButton);
    expect(pay).toHaveBeenCalledWith("PK123456789", "tok-1234567890");
    expect(push).toHaveBeenCalledWith("/order/PK123456789?token=tok-1234567890");
  });

  it("shows the sandbox help in test mode", () => {
    render(<ConfirmStep order={{ orderId: "PK123456789", token: "tok-1234567890" }} quote={quote} filename="doc.pdf" pages={2} onBack={vi.fn()} />);
    expect(screen.getByText(/sandbox payment help/i)).toBeInTheDocument();
  });
});
