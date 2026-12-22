import { beforeEach, describe, expect, it, vi } from "vitest";

const { listSubs, selectRows, ensure } = vi.hoisted(() => ({
  listSubs: vi.fn(),
  selectRows: vi.fn(),
  ensure: vi.fn(),
}));

vi.mock("../../db.js", () => ({
  db: {
    select: () => ({
      from: () => ({
        where: () => ({
          limit: () => selectRows(),
        }),
      }),
    }),
  },
}));

vi.mock("../../dodo.js", () => ({
  dodo: { subscriptions: { list: listSubs } },
}));

vi.mock("../ensure-schema.js", () => ({
  ensureMembershipSchema: ensure,
}));

import { checkGatedAccess, checkMoneyLabColumnAccess } from "./entitlement";

describe("checkGatedAccess", () => {
  beforeEach(() => {
    listSubs.mockReset();
    selectRows.mockReset();
    ensure.mockReset();
    ensure.mockResolvedValue(undefined);
  });

  it("allows an active subscription", async () => {
    listSubs.mockResolvedValue({ items: [{ status: "active" }] });
    await expect(
      checkGatedAccess({ id: "u1", dodoCustomerId: "cus_1" }, "money-lab", "slug"),
    ).resolves.toEqual({ ok: true });
  });

  it("allows an unexpired invite grant without a subscription", async () => {
    selectRows.mockResolvedValueOnce([{ accessUntil: new Date(Date.now() + 86400000) }]);
    await expect(
      checkGatedAccess({ id: "u1" }, "ai-daily", "slug"),
    ).resolves.toEqual({ ok: true });
  });

  it("allows a matching section unlock", async () => {
    selectRows
      .mockResolvedValueOnce([{ accessUntil: null }])
      .mockResolvedValueOnce([{ id: "unlock_1" }]);
    await expect(
      checkGatedAccess({ id: "u1" }, "money-lab", "slug"),
    ).resolves.toEqual({ ok: true });
  });

  it("denies a signed-in reader with no entitlement", async () => {
    selectRows.mockResolvedValueOnce([]).mockResolvedValueOnce([]);
    await expect(
      checkGatedAccess({ id: "u1" }, "money-lab", "slug"),
    ).resolves.toEqual({ ok: false, status: 403, error: "No active subscription" });
  });
});

describe("checkMoneyLabColumnAccess", () => {
  beforeEach(() => {
    listSubs.mockReset();
    selectRows.mockReset();
    ensure.mockReset();
    ensure.mockResolvedValue(undefined);
  });

  it("allows an active subscription", async () => {
    listSubs.mockResolvedValue({ items: [{ status: "active" }] });
    await expect(
      checkMoneyLabColumnAccess({ id: "u1", dodoCustomerId: "cus_1" }),
    ).resolves.toEqual({ ok: true });
  });

  it("allows an unexpired invite grant", async () => {
    selectRows.mockResolvedValueOnce([{ accessUntil: new Date(Date.now() + 86400000) }]);
    await expect(checkMoneyLabColumnAccess({ id: "u1" })).resolves.toEqual({ ok: true });
  });

  it("denies a signed-in reader with no subscription or invite", async () => {
    selectRows.mockResolvedValueOnce([]);
    await expect(checkMoneyLabColumnAccess({ id: "u1" })).resolves.toEqual({
      ok: false,
      status: 403,
      error: "No active subscription",
    });
  });

  it("does not treat a per-article unlock as column access", async () => {
    selectRows.mockResolvedValueOnce([]);
    await expect(checkMoneyLabColumnAccess({ id: "u1" })).resolves.toEqual({
      ok: false,
      status: 403,
      error: "No active subscription",
    });
    expect(selectRows).toHaveBeenCalledTimes(1);
  });
});
