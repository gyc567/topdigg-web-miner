import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSession, checkColumn } = vi.hoisted(() => ({
  getSession: vi.fn(),
  checkColumn: vi.fn(),
}));

vi.mock("../../src/lib/auth.js", () => ({
  auth: { api: { getSession } },
}));

vi.mock("better-auth/node", () => ({
  fromNodeHeaders: (headers: unknown) => headers,
}));

vi.mock("../../src/lib/membership/access/entitlement.js", () => ({
  checkMoneyLabColumnAccess: checkColumn,
}));

import { serveMoneyLabCatalog } from "./_money-lab-catalog";

function mockRes() {
  const res = {
    statusCode: 0,
    body: null as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
    },
  };
  return res;
}

const posts = [
  { slug: "xiaohongshu-daihuo-2026", title: { en: "Xiaohongshu" }, content: { en: "secret body" } },
];

describe("serveMoneyLabCatalog", () => {
  beforeEach(() => {
    getSession.mockReset();
    checkColumn.mockReset();
  });

  it("rejects non-GET requests", async () => {
    const res = mockRes();
    await serveMoneyLabCatalog({ method: "POST", headers: {} }, res, posts);
    expect(res.statusCode).toBe(405);
  });

  it("returns 401 for anonymous readers", async () => {
    getSession.mockResolvedValue(null);
    const res = mockRes();
    await serveMoneyLabCatalog({ method: "GET", headers: {} }, res, posts);
    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({ error: "Unauthorized" });
  });

  it("returns 403 when the reader lacks column access", async () => {
    getSession.mockResolvedValue({ user: { id: "u1" } });
    checkColumn.mockResolvedValue({ ok: false, status: 403, error: "No active subscription" });
    const res = mockRes();
    await serveMoneyLabCatalog({ method: "GET", headers: {} }, res, posts);
    expect(res.statusCode).toBe(403);
  });

  it("returns catalog metadata without bodies", async () => {
    getSession.mockResolvedValue({ user: { id: "u1", dodoCustomerId: "cus_1" } });
    checkColumn.mockResolvedValue({ ok: true });
    const res = mockRes();
    await serveMoneyLabCatalog({ method: "GET", headers: {} }, res, posts);
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({
      posts: [{ slug: "xiaohongshu-daihuo-2026", title: { en: "Xiaohongshu" } }],
    });
    expect(JSON.stringify(res.body)).not.toContain("secret body");
  });
});
