import { describe, expect, it } from "vitest";
import {
  WORKFLOW_CANDIDATES,
  WORKFLOW_PRICE_CNY,
  WORKFLOW_PRICE_USD,
  listedWorkflow,
  listedWorkflows,
  type WorkflowRecord,
} from "./catalog";

const accepted: WorkflowRecord = {
  slug: "sample-video",
  accepted: true,
  output: "video",
  tools: ["LibTV"],
};

describe("workflow catalog", () => {
  it("keeps the decided single-buyout list prices", () => {
    expect(WORKFLOW_PRICE_USD).toBe(29);
    expect(WORKFLOW_PRICE_CNY).toBe(199);
  });

  it("does not list a candidate that has not passed sample and output checks", () => {
    expect(listedWorkflows()).toEqual([]);
    expect(listedWorkflow("alien-commerce")).toBeUndefined();
    expect(WORKFLOW_CANDIDATES.some((item) => item.slug === "alien-commerce" && !item.accepted)).toBe(true);
  });

  it("lists only accepted records", () => {
    const rejected: WorkflowRecord = { ...accepted, slug: "draft", accepted: false };
    expect(listedWorkflows([accepted, rejected]).map((item) => item.slug)).toEqual(["sample-video"]);
    expect(listedWorkflow("sample-video", [accepted, rejected])?.slug).toBe("sample-video");
    expect(listedWorkflow("draft", [accepted, rejected])).toBeUndefined();
  });
});
