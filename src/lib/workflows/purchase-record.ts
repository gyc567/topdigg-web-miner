/** Read a workflow buyout from verified payment metadata. Article unlocks are ignored. */

export type WorkflowPurchaseRecord = {
  userId: string;
  workflowSlug: string;
};

export function workflowPurchaseFromPayment(event: {
  type?: string;
  data?: { metadata?: Record<string, unknown> | null };
}): WorkflowPurchaseRecord | null {
  if (event?.type !== "payment.succeeded") return null;
  const metadata = event.data?.metadata ?? {};
  if (metadata.plan !== "workflow") return null;
  const userId = metadata.user_id;
  const workflowSlug = metadata.workflow_slug;
  if (typeof userId !== "string" || !userId) return null;
  if (typeof workflowSlug !== "string" || !workflowSlug) return null;
  return { userId, workflowSlug };
}
