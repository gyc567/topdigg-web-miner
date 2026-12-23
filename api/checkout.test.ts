/**
 * POST /api/checkout
 *   logged out → 401, Dodo is not called
 *   logged in → session is tied to that user's customer, not a body email
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const { createMock, getSession } = vi.hoisted(() => ({
  createMock: vi.fn(),
  getSession: vi.fn(),
}));

vi.mock("dodopayments", () => {
  class DodoPayments {
    checkoutSessions = { create: createMock };
  }
  return { default: DodoPayments };
});

vi.mock("../src/lib/auth.js", () => ({
  auth: { api: { getSession } },
}));

import handler from "./checkout";

const user = {
  id: "user_1",
  email: "member@example.com",
  name: "Member",
  dodoCustomerId: "cus_123",
};

function res() {
  return {
    statusCode: 200,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
    },
  };
}

beforeEach(() => {
  createMock.mockReset();
  getSession.mockReset();
  vi.stubEnv("DODO_PAYMENTS_API_KEY", "dodo_test_key");
  vi.stubEnv("DODO_PAYMENTS_ENVIRONMENT", "test_mode");
  vi.stubEnv("DODO_PRODUCT_MONTHLY", "pdt_monthly");
  vi.stubEnv("DODO_PRODUCT_YEARLY", "pdt_yearly");
  vi.stubEnv("DODO_PRODUCT_SINGLE", "pdt_single");
  vi.stubEnv("SITE_URL", "https://www.topdigg.com");
  createMock.mockResolvedValue({
    checkout_url: "https://checkout.example/session/abc",
    session_id: "cks_test",
  });
});

describe("POST /api/checkout", () => {
  it("rejects non-POST without calling Dodo", async () => {
    const r = res();
    await handler({ method: "GET" }, r);
    expect(r.statusCode).toBe(405);
    expect(createMock).not.toHaveBeenCalled();
  });

  it("rejects invalid JSON", async () => {
    const r = res();
    await handler({ method: "POST", body: "{", headers: {} }, r);
    expect(r.statusCode).toBe(400);
    expect(r.body).toEqual({ error: "Invalid JSON" });
    expect(createMock).not.toHaveBeenCalled();
  });

  it("rejects an unknown plan", async () => {
    const r = res();
    await handler({ method: "POST", body: { plan: "lifetime" }, headers: {} }, r);
    expect(r.statusCode).toBe(400);
    expect(createMock).not.toHaveBeenCalled();
  });

  it("rejects a workflow plan without creating a payment session", async () => {
    getSession.mockResolvedValue({ user });
    const r = res();
    await handler({ method: "POST", body: { plan: "workflow", workflow_slug: "alien-commerce" }, headers: {} }, r);
    expect(r.statusCode).toBe(400);
    expect(r.body).toEqual({ error: "Unknown plan" });
    expect(createMock).not.toHaveBeenCalled();
  });

  it("rejects a logged-out caller before creating a session", async () => {
    getSession.mockResolvedValue(null);
    const r = res();
    await handler(
      { method: "POST", body: { plan: "monthly", email: "other@example.com" }, headers: {} },
      r,
    );
    expect(r.statusCode).toBe(401);
    expect(r.body).toEqual({ error: "You must be logged in to checkout" });
    expect(createMock).not.toHaveBeenCalled();
  });

  it("attaches the signed-in Dodo customer and ignores a body email", async () => {
    getSession.mockResolvedValue({ user });
    const r = res();
    await handler(
      {
        method: "POST",
        body: { plan: "monthly", email: "attacker@example.com" },
        headers: { host: "www.topdigg.com" },
      },
      r,
    );
    expect(r.statusCode).toBe(200);
    expect(r.body).toMatchObject({
      checkoutUrl: "https://checkout.example/session/abc",
      sessionId: "cks_test",
      plan: "monthly",
      environment: "test_mode",
    });
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        product_cart: [{ product_id: "pdt_monthly", quantity: 1 }],
        customer: { customer_id: "cus_123" },
        always_create_new_customer: false,
        allow_customer_editing_email: false,
        metadata: { plan: "monthly", user_id: "user_1" },
        return_url: "https://www.topdigg.com/checkout",
      }),
    );
  });

  it("falls back to the account email when no customer id is stored", async () => {
    getSession.mockResolvedValue({ user: { ...user, dodoCustomerId: null } });
    const r = res();
    await handler({ method: "POST", body: { plan: "yearly" }, headers: {} }, r);
    expect(r.statusCode).toBe(200);
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        customer: { email: "member@example.com", name: "Member" },
        product_cart: [{ product_id: "pdt_yearly", quantity: 1 }],
      }),
    );
  });

  it("attaches slug and section when unlocking a single gated article", async () => {
    getSession.mockResolvedValue({ user });
    const r = res();
    await handler(
      {
        method: "POST",
        body: { plan: "single", slug: "xiaohongshu-daihuo-2026", section: "money-lab" },
        headers: {},
      },
      r,
    );
    expect(r.statusCode).toBe(200);
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        metadata: {
          plan: "single",
          user_id: "user_1",
          slug: "xiaohongshu-daihuo-2026",
          section: "money-lab",
        },
      }),
    );
  });

  it("rejects a single unlock aimed at a public section", async () => {
    getSession.mockResolvedValue({ user });
    const r = res();
    await handler(
      { method: "POST", body: { plan: "single", slug: "hello", section: "blog" }, headers: {} },
      r,
    );
    expect(r.statusCode).toBe(400);
    expect(createMock).not.toHaveBeenCalled();
  });

  it("fails closed when the product id is not configured", async () => {
    vi.stubEnv("DODO_PRODUCT_MONTHLY", "");
    getSession.mockResolvedValue({ user });
    const r = res();
    await handler({ method: "POST", body: { plan: "monthly" }, headers: {} }, r);
    expect(r.statusCode).toBe(500);
    expect(createMock).not.toHaveBeenCalled();
  });
});
