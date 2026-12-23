import { describe, expect, it, vi } from "vitest";
import { persistWorkflowPurchase } from "./workflow-fulfill";

describe("persistWorkflowPurchase", () => {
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
});
