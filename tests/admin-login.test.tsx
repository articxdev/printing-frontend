import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import AdminLoginPage from "@/app/admin/login/page";
import { ApiError } from "@/lib/api";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/app/providers", () => ({
  useAppConfig: () => ({
    config: { payment_mode: "test", support_contact: "help@example.com", password_login_enabled: true },
    isLoading: false,
    error: null,
    paymentMode: "test",
    supportContact: "help@example.com",
  }),
}));

vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>();
  const adminMe = vi.fn();
  const adminRequestOtp = vi.fn();
  const adminVerifyOtp = vi.fn();
  const adminExchangeSupabaseSession = vi.fn();
  return {
    ...actual,
    __mocks: { adminMe, adminRequestOtp, adminVerifyOtp, adminExchangeSupabaseSession },
    api: {
      ...actual.api,
      adminMe,
      adminRequestOtp,
      adminVerifyOtp,
      adminExchangeSupabaseSession,
    },
  };
});

import * as mockedApi from "@/lib/api";

const __mocks = (mockedApi as unknown as { __mocks: Record<string, ReturnType<typeof vi.fn>> }).__mocks;

beforeEach(() => {
  Object.values(__mocks).forEach((fn) => fn.mockReset());
});

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("AdminLoginPage (Supabase email OTP)", () => {
  it("shows the email form immediately without waiting for the session check", () => {
    // A never-resolving /admin/me must not block rendering the form.
    __mocks.adminMe.mockReturnValue(new Promise(() => {}));
    render(<AdminLoginPage />, { wrapper });
    expect(screen.getByRole("button", { name: /send sign-in code/i })).toBeInTheDocument();
    expect(screen.queryByText(/checking your session/i)).not.toBeInTheDocument();
  });

  it("sends an OTP then verifies a 6-digit code", async () => {
    const user = userEvent.setup();
    __mocks.adminMe.mockRejectedValue(new ApiError(401, "unauthorized", "Please sign in."));
    __mocks.adminRequestOtp.mockResolvedValue({ ok: true, message: "sent" });
    __mocks.adminVerifyOtp.mockResolvedValue({ email: "admin@example.com", csrf: "csrf-1" });
    render(<AdminLoginPage />, { wrapper });

    await user.type(screen.getByLabelText(/admin email/i), "admin@example.com");
    await user.click(screen.getByRole("button", { name: /send sign-in code/i }));

    await waitFor(() => expect(__mocks.adminRequestOtp).toHaveBeenCalledWith("admin@example.com"));
    expect(screen.getByLabelText(/6-digit code/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/6-digit code/i), "123456");
    await user.click(screen.getByRole("button", { name: /email sign-in code/i }));
    await waitFor(() => expect(__mocks.adminVerifyOtp).toHaveBeenCalledWith("admin@example.com", "123456"));
  });

  it("shows a generic error for an invalid code", async () => {
    const user = userEvent.setup();
    __mocks.adminMe.mockRejectedValue(new ApiError(401, "unauthorized", "Please sign in."));
    __mocks.adminRequestOtp.mockResolvedValue({ ok: true, message: "sent" });
    __mocks.adminVerifyOtp.mockRejectedValue(new ApiError(401, "bad_code", "That sign-in code is incorrect or has expired."));
    render(<AdminLoginPage />, { wrapper });

    await user.type(screen.getByLabelText(/admin email/i), "admin@example.com");
    await user.click(screen.getByRole("button", { name: /send sign-in code/i }));
    await waitFor(() => expect(screen.getByLabelText(/6-digit code/i)).toBeInTheDocument());
    await user.type(screen.getByLabelText(/6-digit code/i), "000000");
    await user.click(screen.getByRole("button", { name: /email sign-in code/i }));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(/incorrect or has expired/i),
    );
  });

  it("offers password fallback while enabled", () => {
    __mocks.adminMe.mockRejectedValue(new ApiError(401, "unauthorized", "Please sign in."));
    render(<AdminLoginPage />, { wrapper });
    expect(screen.getByRole("button", { name: /use password instead/i })).toBeInTheDocument();
  });

  it("exchanges a magic-link access token from the URL hash", async () => {
    window.history.replaceState(null, "", "/admin/login#access_token=supabase-magic-link-token-123456&type=magiclink");
    __mocks.adminMe.mockRejectedValue(new ApiError(401, "unauthorized", "Please sign in."));
    __mocks.adminExchangeSupabaseSession.mockResolvedValue({ email: "admin@example.com", csrf: "csrf-1" });
    render(<AdminLoginPage />, { wrapper });
    await waitFor(() => expect(__mocks.adminExchangeSupabaseSession).toHaveBeenCalledWith("supabase-magic-link-token-123456"));
    expect(window.location.hash).toBe("");
  });
});
