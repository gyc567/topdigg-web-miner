/**
 * GET /api/account — aggregated account data for the signed-in user.
 *
 * Requires a valid Better Auth session cookie. Returns the user, their Dodo
 * subscriptions (membership status) and credit balances. Falls back to cached
 * balances when Dodo is unreachable, marked with `stale: true`.
 */
import { auth } from "../src/lib/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { dodo, DODO_ENVIRONMENT } from "../src/lib/dodo.js";
import { db } from "../src/lib/db.js";
import { contentUnlock, workflowPurchase } from "../src/db/app-schema.js";
import { desc, eq } from "drizzle-orm";

/** The Dodo plugin adds dodoCustomerId to the user row at runtime. */
type SessionUser = {
  id: string;
  email: string;
  name: string;
  emailVerified?: boolean;
  dodoCustomerId?: string | null;
};

async function getSessionUser(req: any): Promise<SessionUser | null> {
  const headers = fromNodeHeaders(req.headers ?? {});
  const session = await auth.api.getSession({ headers });
  return (session?.user as SessionUser | undefined) ?? null;
}

export default async function handler(req: any, res: any) {
  // /api/workflows is rewritten here so Hobby stays within 12 functions.
  if (req.query?.workflow === "1") {
    const { default: downloadWorkflow } = await import("../src/lib/workflows/server/download.js");
    await downloadWorkflow(req, res);
    return;
  }

  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const user = await getSessionUser(req);
  if (!user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const result: any = {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      emailVerified: user.emailVerified ?? false,
      dodoCustomerId: user.dodoCustomerId,
    },
    environment: DODO_ENVIRONMENT,
    subscriptions: [],
    credits: [],
    unlocks: [],
    workflows: [],
  };

  // Unlocked content (purchase or credit redemption).
  try {
    const rows = await db
      .select({
        id: contentUnlock.id,
        section: contentUnlock.section,
        contentSlug: contentUnlock.contentSlug,
        source: contentUnlock.source,
        creditsSpent: contentUnlock.creditsSpent,
        createdAt: contentUnlock.createdAt,
      })
      .from(contentUnlock)
      .where(eq(contentUnlock.userId, user.id))
      .orderBy(desc(contentUnlock.createdAt));
    result.unlocks = rows.map((r: any) => ({
      id: r.id,
      section: r.section,
      contentSlug: r.contentSlug,
      source: r.source,
      creditsSpent: r.creditsSpent,
      createdAt: r.createdAt,
    }));
  } catch (err: any) {
    console.error("[api/account] unlocks failed:", err?.message ?? err);
  }

  try {
    const { ensureMembershipSchema } = await import("../src/lib/membership/ensure-schema.js");
    await ensureMembershipSchema();
    const rows = await db
      .select({
        id: workflowPurchase.id,
        workflowSlug: workflowPurchase.workflowSlug,
        purchasedAt: workflowPurchase.purchasedAt,
        updatesUntil: workflowPurchase.updatesUntil,
        downloadedAt: workflowPurchase.downloadedAt,
        refundedAt: workflowPurchase.refundedAt,
      })
      .from(workflowPurchase)
      .where(eq(workflowPurchase.userId, user.id))
      .orderBy(desc(workflowPurchase.purchasedAt));
    result.workflows = rows.map((row) => ({
      id: row.id,
      workflowSlug: row.workflowSlug,
      purchasedAt: row.purchasedAt,
      updatesUntil: row.updatesUntil,
      downloadedAt: row.downloadedAt,
      refundedAt: row.refundedAt,
    }));
  } catch (err: any) {
    console.error("[api/account] workflows failed:", err?.message ?? err);
  }

  if (user.dodoCustomerId) {
    // Subscriptions → membership status. Fail soft: empty list, not an error.
    try {
      const subs = await dodo.subscriptions.list({ customer_id: user.dodoCustomerId });
      result.subscriptions = (subs.items ?? []).map((s: any) => ({
        subscriptionId: s.subscription_id,
        status: s.status,
        productId: s.product_id,
        nextBillingDate: s.next_billing_date,
        amount: s.recurring_pre_tax_amount,
        currency: s.currency,
      }));
    } catch (err: any) {
      console.error("[api/account] subscriptions failed:", err?.message ?? err);
      result.subscriptionsError = true;
    }

    // Credit balances. Fail soft with a stale marker.
    try {
      const credits = await dodo.customers.listCreditEntitlements(user.dodoCustomerId);
      result.credits = (credits.items ?? []).map((c: any) => ({
        creditEntitlementId: c.credit_entitlement_id,
        name: c.credit_entitlement_name ?? c.name,
        balance: c.balance,
        stale: false,
      }));
    } catch (err: any) {
      console.error("[api/account] credits failed:", err?.message ?? err);
      result.creditsStale = true;
    }
  }

  res.status(200).json(result);
}
