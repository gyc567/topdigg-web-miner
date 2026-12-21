import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { PaywallLock } from "./PaywallLock";

vi.mock("dodopayments-checkout", () => ({
  DodoPayments: { Initialize: vi.fn(), Checkout: { open: vi.fn() } },
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe("PaywallLock", () => {
  it("asks anonymous readers to sign in", () => {
    render(
      <MemoryRouter>
        <PaywallLock section="money-lab" slug="xiaohongshu-daihuo-2026" signedIn={false} onUnlocked={async () => undefined} />
      </MemoryRouter>,
    );
    expect(screen.getByText("paywall.teaser")).toBeTruthy();
    expect(screen.getByText("paywall.login")).toBeTruthy();
    expect(document.querySelector("[data-paywall-locked]")).toBeTruthy();
  });

  it("offers credits and single purchase when signed in", () => {
    render(
      <MemoryRouter>
        <PaywallLock section="money-lab" slug="xiaohongshu-daihuo-2026" signedIn onUnlocked={async () => undefined} />
      </MemoryRouter>,
    );
    expect(screen.getByText("paywall.unlock")).toBeTruthy();
    expect(screen.getByText("paywall.buySingle")).toBeTruthy();
  });
});
