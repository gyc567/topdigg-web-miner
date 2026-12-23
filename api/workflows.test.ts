import { beforeEach, describe, expect, it, vi } from "vitest";

const { getSession, listedWorkflow, limit, ensureMembershipSchema } = vi.hoisted(() => ({
  getSession: vi.fn(),
  listedWorkflow: vi.fn(),
  limit: vi.fn(),
  ensureMembershipSchema: vi.fn(),
}));

vi.mock("../src/lib/auth.js", () => ({
  auth: { api: { getSession } },
}));

vi.mock("../src/lib/workflows/catalog.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../src/lib/workflows/catalog.js")>();
  return { ...actual, listedWorkflow };
});

vi.mock("../src/lib/db.js", () => ({
  db: {
    select: () => ({
      from: () => ({
        where: () => ({ limit }),
      }),
    }),
  },
}));

vi.mock("../src/lib/membership/ensure-schema.js", () => ({
  ensureMembershipSchema,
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
  limit.mockReset();
  ensureMembershipSchema.mockReset();
  ensureMembershipSchema.mockResolvedValue(undefined);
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

    const badSlug = res();
    await handler({ method: "GET", query: { slug: ["alien-commerce"] } }, badSlug);
    expect(badSlug.statusCode).toBe(404);
  });

  it("requires login before a listed workflow download", async () => {
    listedWorkflow.mockReturnValue({ slug: "sample-video", accepted: true });
    getSession.mockResolvedValue(null);
    const r = res();
    await handler({ method: "GET", query: { slug: "sample-video" }, headers: {} }, r);
    expect(r.statusCode).toBe(401);
  });

  it("refuses a signed-in account with no purchase", async () => {
    listedWorkflow.mockReturnValue({ slug: "sample-video", accepted: true });
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    limit.mockResolvedValue([]);
    const r = res();
    await handler({ method: "GET", query: { slug: "sample-video" } }, r);
    expect(r.statusCode).toBe(403);
    expect(r.body).toMatchObject({ error: "No workflow entitlement" });
  });

  it("refuses a refunded purchase and still withholds an unpublished pack", async () => {
    listedWorkflow.mockReturnValue({ slug: "sample-video", accepted: true });
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    limit.mockResolvedValueOnce([
      {
        workflowSlug: "sample-video",
        updatesUntil: new Date("2027-12-23"),
        downloadedAt: null,
        refundedAt: new Date("2026-12-24"),
      },
    ]);
    const denied = res();
    await handler({ method: "GET", query: { slug: "sample-video" }, headers: {} }, denied);
    expect(denied.statusCode).toBe(403);

    limit.mockResolvedValueOnce([
      {
        workflowSlug: "sample-video",
        updatesUntil: new Date("2027-12-23"),
        downloadedAt: null,
        refundedAt: null,
      },
    ]);
    const held = res();
    await handler({ method: "GET", query: { slug: "sample-video" }, headers: {} }, held);
    expect(held.statusCode).toBe(409);
    expect(held.body).toMatchObject({ error: "Workflow pack is not published" });
  });

  it("returns 502 when the entitlement lookup fails", async () => {
    listedWorkflow.mockReturnValue({ slug: "sample-video", accepted: true });
    getSession.mockResolvedValue({ user: { id: "user_1" } });
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    ensureMembershipSchema.mockRejectedValueOnce("schema down");
    const stringFailure = res();
    await handler({ method: "GET", query: { slug: "sample-video" }, headers: {} }, stringFailure);
    expect(stringFailure.statusCode).toBe(502);

    ensureMembershipSchema.mockRejectedValueOnce(new Error("schema down"));
    const errorFailure = res();
    await handler({ method: "GET", query: { slug: "sample-video" }, headers: {} }, errorFailure);
    expect(errorFailure.statusCode).toBe(502);
    errorLog.mockRestore();
  });
});
