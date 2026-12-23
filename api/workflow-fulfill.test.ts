import { afterEach, describe, expect, it, vi } from "vitest";

const { sql } = vi.hoisted(() => ({
  sql: vi.fn(),
}));

vi.mock("@neondatabase/serverless", () => ({
  neon: () => sql,
}));

import { persistWorkflowPurchase } from "./workflow-fulfill";

describe("persistWorkflowPurchase", () => {
  afterEach(() => {
    delete process.env.DATABASE_URL;
    sql.mockReset();
  });

  it("skips non-workflow payments and missing database without throwing", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    delete process.env.DATABASE_URL;
    await expect(
      persistWorkflowPurchase({
        type: "payment.succeeded",
        data: { metadata: { plan: "single", user_id: "u1", slug: "article" } },
      }),
    ).resolves.toBeUndefined();
    await expect(
      persistWorkflowPurchase({
        type: "payment.succeeded",
        data: { metadata: { plan: "workflow", user_id: "u1", workflow_slug: "sample-video" } },
      }),
    ).resolves.toBeUndefined();
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it("writes a workflow purchase when the database is configured", async () => {
    process.env.DATABASE_URL = "postgres://example";
    sql.mockResolvedValue([]);
    await persistWorkflowPurchase({
      type: "payment.succeeded",
      data: { metadata: { plan: "workflow", user_id: "u1", workflow_slug: "sample-video" } },
    });
    expect(sql).toHaveBeenCalledTimes(3);
  });
});
