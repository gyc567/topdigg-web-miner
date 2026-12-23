import { describe, expect, it } from "vitest";
import {
  canDownloadWorkflowPack,
  hasWorkflowEntitlement,
  updatesUntilFrom,
  type WorkflowPurchase,
} from "./entitlement";

const bought: WorkflowPurchase = {
  workflowSlug: "sample-video",
  updatesUntil: new Date("2027-12-23T00:00:00Z"),
  downloadedAt: null,
  refundedAt: null,
};

describe("workflow entitlement", () => {
  it("grants access only for a matching purchase that was not refunded", () => {
    expect(hasWorkflowEntitlement(bought, "sample-video")).toBe(true);
    expect(hasWorkflowEntitlement(bought, "other")).toBe(false);
    expect(hasWorkflowEntitlement(null, "sample-video")).toBe(false);
    expect(hasWorkflowEntitlement({ ...bought, refundedAt: new Date() }, "sample-video")).toBe(false);
    expect(canDownloadWorkflowPack(null, "sample-video")).toBe(false);
  });

  it("allows the first download after the update window, and later downloads only inside it", () => {
    const later = new Date("2028-01-01T00:00:00Z");
    expect(canDownloadWorkflowPack(bought, "sample-video", later)).toBe(true);
    expect(
      canDownloadWorkflowPack({ ...bought, downloadedAt: new Date("2026-12-24T00:00:00Z") }, "sample-video", later),
    ).toBe(false);
    expect(
      canDownloadWorkflowPack(
        { ...bought, downloadedAt: new Date("2026-12-24T00:00:00Z") },
        "sample-video",
        new Date("2027-01-01T00:00:00Z"),
      ),
    ).toBe(true);
  });

  it("sets the update deadline twelve months after purchase", () => {
    expect(updatesUntilFrom(new Date("2026-12-23T00:00:00Z")).toISOString()).toBe("2027-12-23T00:00:00.000Z");
  });
});
