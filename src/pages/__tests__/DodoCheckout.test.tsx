import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import DodoCheckout from "../DodoCheckout";

const sessionState = vi.hoisted(() => ({
  data: null as { user: { id: string } } | null,
  isPending: false,
}));

const dodo = vi.hoisted(() => ({
  Initialize: vi.fn(),
  open: vi.fn(),
}));

vi.mock("@/lib/auth-client", () => ({
  useSession: () => sessionState,
}));

vi.mock("dodopayments-checkout", () => ({
  DodoPayments: { Initialize: dodo.Initialize, Checkout: { open: dodo.open } },
}));

const leftover = [
  "Dodo Payments Checkout Test",
  "Environment:",
  "live_mode",
  "Display mode:",
  "Open Checkout (Overlay)",
  "Clear log",
  "Waiting for events",
  "Test card:",
  "4242",
  "Creating session",
];

function renderCheckout(path = "/checkout") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <DodoCheckout />
    </MemoryRouter>,
  );
}

beforeEach(async () => {
  sessionState.data = null;
  sessionState.isPending = false;
  dodo.Initialize.mockReset();
  dodo.open.mockReset();
  await i18n.changeLanguage("en");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("DodoCheckout", () => {
  it("shows a calm anonymous checkout without leftover test copy", async () => {
    renderCheckout();
    expect(await screen.findByRole("heading", { name: "Checkout" })).toBeTruthy();
    expect(screen.getByText(/Sign in first/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Go to payment" })).toHaveProperty("disabled", true);
    const options = screen.getAllByRole("option").map((option) => option.textContent);
    expect(options).toEqual([
      "Monthly membership · $9.90 / mo",
      "Yearly membership · $89.90 / yr",
    ]);
    for (const text of leftover) {
      expect(document.body.textContent).not.toContain(text);
    }
    expect(dodo.Initialize).toHaveBeenCalledWith(
      expect.objectContaining({ displayType: "overlay" }),
    );
  });

  it("uses the zh-Hans heading and pay button", async () => {
    await i18n.changeLanguage("zh-Hans");
    renderCheckout("/checkout?lang=zh-Hans");
    expect(await screen.findByRole("heading", { name: "结账" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "去支付" })).toHaveProperty("disabled", true);
    expect(screen.getByText(/请先登录/)).toBeTruthy();
  });

  it("defaults ?plan=single to monthly and honors ?plan=yearly", async () => {
    const { unmount } = renderCheckout("/checkout?plan=single");
    expect((await screen.findByRole("combobox")) as HTMLSelectElement).toHaveProperty("value", "monthly");
    unmount();
    renderCheckout("/checkout?plan=yearly");
    expect((await screen.findByRole("combobox")) as HTMLSelectElement).toHaveProperty("value", "yearly");
  });

  it("shows confirming copy and an account link after return, without treating query params as entitlement", async () => {
    renderCheckout("/checkout?payment_id=pay_123&status=succeeded&email=buyer@example.com");
    expect(await screen.findByText("Confirming payment")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Account" }).getAttribute("href")).toBe("/account");
    expect(document.body.textContent).not.toContain("pay_123");
    expect(document.body.textContent).not.toContain("buyer@example.com");
    expect(document.body.textContent).not.toContain("succeeded");
  });

  it("lets a signed-in visitor start overlay checkout and keeps slug/section pass-through", async () => {
    sessionState.data = { user: { id: "user_1" } };
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ checkoutUrl: "https://checkout.example/session" }),
    });
    vi.stubGlobal("fetch", fetchMock);
    renderCheckout("/checkout?plan=yearly&slug=xiaohongshu-daihuo-2026&section=money-lab");
    const button = await screen.findByRole("button", { name: "Go to payment" });
    expect(button).toHaveProperty("disabled", false);
    fireEvent.click(button);
    await waitFor(() => expect(dodo.open).toHaveBeenCalledWith({ checkoutUrl: "https://checkout.example/session" }));
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/checkout",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          plan: "yearly",
          slug: "xiaohongshu-daihuo-2026",
          section: "money-lab",
        }),
      }),
    );
  });

  it("shows the calm error copy when session creation fails", async () => {
    sessionState.data = { user: { id: "user_1" } };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ error: "boom" }),
      }),
    );
    renderCheckout();
    fireEvent.click(await screen.findByRole("button", { name: "Go to payment" }));
    expect(await screen.findByText("Could not start payment. Please try again.")).toBeTruthy();
    expect(document.body.textContent).not.toContain("boom");
    expect(dodo.open).not.toHaveBeenCalled();
  });

  it("lets the visitor switch to yearly and still shows the calm error if the session payload is empty", async () => {
    sessionState.data = { user: { id: "user_1" } };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => {
          throw new Error("invalid json");
        },
      }),
    );
    renderCheckout();
    fireEvent.change(await screen.findByRole("combobox"), { target: { value: "yearly" } });
    expect(screen.getByRole("combobox")).toHaveProperty("value", "yearly");
    fireEvent.click(screen.getByRole("button", { name: "Go to payment" }));
    expect(await screen.findByText("Could not start payment. Please try again.")).toBeTruthy();
    expect(dodo.open).not.toHaveBeenCalled();
  });
});
