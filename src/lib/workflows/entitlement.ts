/** Workflow download rights. Reading membership, credits, and invites do not apply. */

export type WorkflowPurchase = {
  workflowSlug: string;
  updatesUntil: Date;
  downloadedAt: Date | null;
  refundedAt: Date | null;
};

export function hasWorkflowEntitlement(
  purchase: WorkflowPurchase | null | undefined,
  slug: string,
): boolean {
  return Boolean(purchase && purchase.workflowSlug === slug && !purchase.refundedAt);
}

export function canDownloadWorkflowPack(
  purchase: WorkflowPurchase | null | undefined,
  slug: string,
  now: Date = new Date(),
): boolean {
  if (!hasWorkflowEntitlement(purchase, slug) || !purchase) return false;
  if (purchase.downloadedAt) return purchase.updatesUntil.getTime() >= now.getTime();
  return true;
}

export function updatesUntilFrom(purchasedAt: Date, months = 12): Date {
  const next = new Date(purchasedAt.getTime());
  next.setUTCMonth(next.getUTCMonth() + months);
  return next;
}
