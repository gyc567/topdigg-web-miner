import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSession, listedWorkflow } = vi.hoisted(() => ({
  getSession: vi.fn(),
  listedWorkflow: vi.fn(),
}));

vi.mock("../src/lib/auth.js", () => ({
  auth: { api: { getSession } },
}));

vi.mock("../src/lib/workflows/catalog.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../src/lib/workflows/catalog.js")>();
  return { ...actual, listedWorkflow };
});

vi.mock("../src/lib/db.js", () => ({
  db: { select: vi.fn() },
}));

vi.mock("../src/lib/membership/ensure-schema.js", () => ({
  ensureMembershipSchema: vi.fn(),
}));

import handler from "./workflows";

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
  getSession.mockReset();
  listedWorkflow.mockReset();
  listedWorkflow.mockReturnValue(undefined);
});

describe("GET /api/workflows", () => {
  it("rejects non-GET", async () => {
    const r = res();
    await handler({ method: "POST", query: {} }, r);
    expect(r.statusCode).toBe(405);
  });

  it("does not serve an unlisted candidate, even when signed in", async () => {
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    const r = res();
    await handler({ method: "GET", query: { slug: "alien-commerce" }, headers: {} }, r);
    expect(r.statusCode).toBe(404);
    expect(r.body).toMatchObject({ error: "Workflow is not listed" });
  });

  it("requires login before a listed workflow download", async () => {
    listedWorkflow.mockReturnValue({ slug: "sample-video", accepted: true });
    getSession.mockResolvedValue(null);
    const r = res();
    await handler({ method: "GET", query: { slug: "sample-video" }, headers: {} }, r);
    expect(r.statusCode).toBe(401);
  });
});
