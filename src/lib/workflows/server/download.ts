/**
 * GET /api/workflows?slug= — download gate for a purchased workflow pack.
 * Served through /api/account so the Hobby function count stays at 12.
 */
import { fromNodeHeaders } from "better-auth/node";
import { and, eq } from "drizzle-orm";
import { auth } from "../../auth.js";
import { db } from "../../db.js";
import { workflowPurchase } from "../../../db/app-schema.js";
import { listedWorkflow } from "../catalog.js";
import { canDownloadWorkflowPack } from "../entitlement.js";
import { workflowPurchaseGate } from "../purchase-gate.js";
import { ensureMembershipSchema } from "../../membership/ensure-schema.js";

type SessionUser = { id: string };

async function sessionUser(req: { headers?: Record<string, string | string[] | undefined> }): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers ?? {}) });
  const user = session?.user as SessionUser | undefined;
  return user?.id ? user : null;
}

type WorkflowResponse = {
  status: (code: number) => WorkflowResponse;
  json: (payload: unknown) => void;
};

export default async function downloadWorkflow(
  req: { method?: string; query?: { slug?: unknown }; headers?: Record<string, string | string[] | undefined> },
  res: WorkflowResponse,
) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const slug = typeof req.query?.slug === "string" ? req.query.slug : "";
  const gate = workflowPurchaseGate();
  if (!listedWorkflow(slug)) {
    res.status(404).json({ error: "Workflow is not listed", purchase: gate });
    return;
  }

  const user = await sessionUser(req);
  if (!user) {
    res.status(401).json({ error: "You must be logged in to download a workflow" });
    return;
  }

  try {
    await ensureMembershipSchema();
    const rows = await db
      .select()
      .from(workflowPurchase)
      .where(and(eq(workflowPurchase.userId, user.id), eq(workflowPurchase.workflowSlug, slug)))
      .limit(1);
    const row = rows[0];
    const purchase = row
      ? {
          workflowSlug: row.workflowSlug,
          updatesUntil: row.updatesUntil,
          downloadedAt: row.downloadedAt,
          refundedAt: row.refundedAt,
        }
      : null;
    if (!canDownloadWorkflowPack(purchase, slug)) {
      res.status(403).json({ error: "No workflow entitlement", purchase: gate });
      return;
    }
    res.status(409).json({ error: "Workflow pack is not published", purchase: gate });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Download check failed";
    console.error("[api/workflows]", message);
    res.status(502).json({ error: "Download check failed" });
  }
}
