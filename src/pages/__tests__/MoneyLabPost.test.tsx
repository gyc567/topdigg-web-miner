import { render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import MoneyLabPost from "../MoneyLabPost";

vi.mock("@/lib/auth-client", () => ({
  useSession: () => ({ data: null }),
}));

vi.mock("dodopayments-checkout", () => ({
  DodoPayments: { Initialize: vi.fn(), Checkout: { open: vi.fn() } },
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("MoneyLabPost", () => {
  it("shows the slug teaser and lock when the body API denies access", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 401 }));
    await i18n.changeLanguage("zh-Hans");
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={["/money-lab/xiaohongshu-daihuo-2026"]}>
          <Routes>
            <Route path="/money-lab/:slug" element={<MoneyLabPost />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>,
    );
    await waitFor(() => expect(document.querySelector("[data-paywall-locked]")).toBeTruthy());
    expect(screen.getByText(/无需粉丝基础/)).toBeTruthy();
    expect(document.body.textContent).not.toContain("无货源带货");
  });
});
