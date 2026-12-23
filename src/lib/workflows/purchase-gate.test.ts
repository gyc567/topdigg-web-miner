import { describe, expect, it } from "vitest";
import { readingAccessUnlocksWorkflow, workflowPurchaseGate } from "./purchase-gate";
import type { WorkflowRecord } from "./catalog";

const accepted: WorkflowRecord = {
  slug: "sample-video",
  accepted: true,
  output: "video",
  tools: ["LibTV"],
};

describe("workflow purchase gate", () => {
  it("stays closed when no workflow has passed acceptance", () => {
    expect(workflowPurchaseGate()).toEqual({
      open: false,
      reasons: ["no_accepted_workflow", "checkout_not_verified"],
    });
  });

  it("still stays closed after acceptance until checkout is verified", () => {
    expect(workflowPurchaseGate([accepted])).toEqual({
      open: false,
      reasons: ["checkout_not_verified"],
    });
  });

  it("does not let reading membership, credits, or invites open a workflow", () => {
    expect(readingAccessUnlocksWorkflow()).toBe(false);
  });
});
