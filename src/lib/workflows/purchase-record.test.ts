import { describe, expect, it } from "vitest";
import { workflowPurchaseFromPayment } from "./purchase-record";

describe("workflowPurchaseFromPayment", () => {
  it("reads a workflow buyout and ignores article or membership payments", () => {
    expect(
      workflowPurchaseFromPayment({
        type: "payment.succeeded",
        data: { metadata: { plan: "workflow", user_id: "u1", workflow_slug: "sample-video" } },
      }),
    ).toEqual({ userId: "u1", workflowSlug: "sample-video" });
    expect(
      workflowPurchaseFromPayment({
        type: "payment.succeeded",
        data: { metadata: { plan: "single", user_id: "u1", slug: "article" } },
      }),
    ).toBeNull();
    expect(workflowPurchaseFromPayment({ type: "subscription.active", data: { metadata: { plan: "workflow" } } })).toBeNull();
  });

  it("rejects incomplete metadata", () => {
    expect(
      workflowPurchaseFromPayment({
        type: "payment.succeeded",
        data: { metadata: { plan: "workflow", user_id: "u1" } },
      }),
    ).toBeNull();
    expect(workflowPurchaseFromPayment({ type: "payment.succeeded" })).toBeNull();
    expect(
      workflowPurchaseFromPayment({
        type: "payment.succeeded",
        data: { metadata: { plan: "workflow", user_id: "", workflow_slug: "sample-video" } },
      }),
    ).toBeNull();
  });
});
