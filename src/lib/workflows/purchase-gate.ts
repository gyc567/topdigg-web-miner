import { listedWorkflows, type WorkflowRecord } from "./catalog.js";

export type PurchaseBlock = "no_accepted_workflow" | "checkout_not_verified";

export type PurchaseGate = {
  open: boolean;
  reasons: PurchaseBlock[];
};

/**
 * First ship does not create a live workflow charge.
 * The shelf stays closed until a workflow is accepted and checkout is verified.
 */
export function workflowPurchaseGate(
  records?: readonly WorkflowRecord[],
): PurchaseGate {
  const reasons: PurchaseBlock[] = [];
  if (listedWorkflows(records).length === 0) reasons.push("no_accepted_workflow");
  reasons.push("checkout_not_verified");
  return { open: false, reasons };
}

export function readingAccessUnlocksWorkflow(): false {
  return false;
}
