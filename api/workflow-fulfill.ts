/** Persist a workflow buyout from a verified payment. Does not open checkout. */
import { workflowPurchaseFromPayment } from "../src/lib/workflows/purchase-record.js";
import { updatesUntilFrom } from "../src/lib/workflows/entitlement.js";

export async function persistWorkflowPurchase(event: unknown): Promise<void> {
  const purchase = workflowPurchaseFromPayment(event as Parameters<typeof workflowPurchaseFromPayment>[0]);
  if (!purchase) return;
  if (!process.env.DATABASE_URL) {
    console.log("[dodo-webhook] DATABASE_URL missing — skip workflow purchase write");
    return;
  }
  const { neon } = await import("@neondatabase/serverless");
  const sql = neon(process.env.DATABASE_URL);
  const purchasedAt = new Date();
  const updatesUntil = updatesUntilFrom(purchasedAt);
  await sql`CREATE TABLE IF NOT EXISTS workflow_purchase (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    workflow_slug TEXT NOT NULL,
    purchased_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updates_until TIMESTAMPTZ NOT NULL,
    downloaded_at TIMESTAMPTZ,
    refunded_at TIMESTAMPTZ
  )`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS workflow_purchase_user_slug_idx
    ON workflow_purchase (user_id, workflow_slug)`;
  await sql`INSERT INTO workflow_purchase (id, user_id, workflow_slug, purchased_at, updates_until)
    VALUES (${crypto.randomUUID()}, ${purchase.userId}, ${purchase.workflowSlug}, ${purchasedAt.toISOString()}, ${updatesUntil.toISOString()})
    ON CONFLICT (user_id, workflow_slug) DO NOTHING`;
}
