import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import AdminLoginPage from "@/app/admin/login/page";
import { ApiError, api } from "@/lib/api";

const requestOtp = vi.fn();
const verifyOtp = vi.fn();
const exchangeSupabaseSession = vi.fn();
const login = vi.fn();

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

vi.mock("@/lib/admin-auth", () => ({
  useAdminAuth: () => ({
    isLoading: false,
    isAuthenticated: false,
    requestOtp,
    verifyOtp,
    exchangeSupabaseSession,
    login,
    logout: vi.fn(),
  }),
}));

vi.mock("@/lib/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api")>();
  return { ...actual, api: { ...actual.api, adminRequestOtp: vi.fn(), adminVerifyOtp: vi.fn(), adminLogin: vi.fn() } };
});

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("AdminLoginPage (Supabase email OTP)", () => {
  it("sends an OTP then verifies a 6-digit code", async () => {
    const user = userEvent.setup();
    requestOtp.mockResolvedValue(undefined);
    verifyOtp.mockResolvedValue(undefined);
    render(<AdminLoginPage />, { wrapper });

    expect(screen.getByRole("button", { name: /send sign-in code/i })).toBeInTheDocument();
    await user.type(screen.getByLabelText(/admin email/i), "admin@example.com");
    await user.click(screen.getByRole("button", { name: /send sign-in code/i }));

    await waitFor(() => expect(requestOtp).toHaveBeenCalledWith("admin@example.com"));
    expect(screen.getByLabelText(/6-digit code/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/6-digit code/i), "123456");
    await user.click(screen.getByRole("button", { name: /email sign-in code/i }));
    await waitFor(() => expect(verifyOtp).toHaveBeenCalledWith("admin@example.com", "123456"));
  });

  it("shows a generic error for an invalid code", async () => {
    const user = userEvent.setup();
    requestOtp.mockResolvedValue(undefined);
    verifyOtp.mockRejectedValue(new ApiError(401, "bad_code", "That sign-in code is incorrect or has expired."));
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

  it("offers password fallback while enabled", async () => {
    const user = userEvent.setup();
    render(<AdminLoginPage />, { wrapper });
    await user.click(screen.getByRole("button", { name: /use password instead/i }));
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
  });

  it("exchanges a magic-link access token from the URL hash", async () => {
    window.history.replaceState(null, "", "/admin/login#access_token=supabase-magic-link-token-123456&type=magiclink");
    exchangeSupabaseSession.mockResolvedValue(undefined);
    render(<AdminLoginPage />, { wrapper });
    await waitFor(() => expect(exchangeSupabaseSession).toHaveBeenCalledWith("supabase-magic-link-token-123456"));
    expect(window.location.hash).toBe("");
  });
});
