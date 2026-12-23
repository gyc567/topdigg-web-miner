/**
 * POST /api/webhooks/dodo — verify the raw body, then fulfil.
 * Edge runtime keeps the exact bytes the signature was computed over.
 */
import { Webhook } from "standardwebhooks";

export const config = { runtime: "edge" };

/** Webhook types we act on. Everything else is acknowledged and ignored. */
const HANDLED_TYPES = new Set([
  "payment.succeeded",
  "payment.failed",
  "subscription.active",
  "subscription.updated",
  "subscription.cancelled",
  "subscription.past_due",
  "subscription.expired",
  // Credits: keep the cached balance in sync (see docs/membership-system-plan.md §7.5)
  "credit.added",
  "credit.deducted",
  "credit.manual_adjustment",
  "credit.expired",
  "credit.rolled_over",
  "credit.balance_low",
]);

/**
 * Idempotency claim for `webhook-id`.
 *
 * Dodo retries on any non-2xx and does not guarantee ordering, so the same
 * webhook can arrive more than once. A durable store (unique insert on
 * webhook-id, committed in the same transaction as the fulfilment work) is
 * required before going live — this in-memory map only survives within a
 * single isolate. See webhooks.md, "Production handler: durable and
 * idempotent".
 */
const claimed = new Map<string, number>();
const CLAIM_TTL_MS = 10 * 60 * 1000;

function claimWebhookId(webhookId: string): boolean {
  const now = Date.now();
  for (const [id, at] of claimed) {
    if (now - at > CLAIM_TTL_MS) claimed.delete(id);
  }
  if (claimed.has(webhookId)) return false;
  claimed.set(webhookId, now);
  return true;
}

async function persistSinglePurchase(event: any): Promise<void> {
  const { singleUnlockFromPayment } = await import("../../src/lib/membership/access/single-unlock.js");
  const unlock = singleUnlockFromPayment(event);
  if (!unlock) {
    console.log("[dodo-webhook] payment.succeeded — no single-article unlock metadata");
    return;
  }
  if (!process.env.DATABASE_URL) {
    console.log("[dodo-webhook] DATABASE_URL missing — skip unlock write");
    return;
  }
  const { neon } = await import("@neondatabase/serverless");
  const sql = neon(process.env.DATABASE_URL);
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS content_unlock_user_section_slug_idx
    ON content_unlock (user_id, section, content_slug)`;
  await sql`DROP INDEX IF EXISTS content_unlock_user_slug_idx`;
  await sql`INSERT INTO content_unlock (id, user_id, section, content_slug, source, credits_spent)
    VALUES (${crypto.randomUUID()}, ${unlock.userId}, ${unlock.section}, ${unlock.slug}, ${"purchase"}, ${0})
    ON CONFLICT (user_id, section, content_slug) DO NOTHING`;
  console.log(
    `[dodo-webhook] unlocked ${unlock.section}/${unlock.slug} for ${unlock.userId}`,
  );
}

async function fulfil(event: any): Promise<void> {
  const data = event?.data ?? {};
  const customerEmail = data?.customer?.email ?? "(unknown)";
  const plan = data?.metadata?.plan ?? "(unknown)";

  switch (event.type) {
    case "payment.succeeded":
      console.log(
        `[dodo-webhook] payment.succeeded — grant one-time access to ${customerEmail} (payment ${data.payment_id}, plan ${plan})`,
      );
      await persistSinglePurchase(event);
      {
        const { persistWorkflowPurchase } = await import("../../src/lib/workflows/server/fulfill.js");
        await persistWorkflowPurchase(event);
      }
      break;
    case "subscription.active":
      console.log(
        `[dodo-webhook] subscription.active — grant membership to ${customerEmail} (subscription ${data.subscription_id}, plan ${plan})`,
      );
      break;
    case "subscription.cancelled":
    case "subscription.expired":
      console.log(
        `[dodo-webhook] ${event.type} — revoke membership for ${customerEmail} (subscription ${data.subscription_id})`,
      );
      break;
    case "subscription.past_due":
      console.log(
        `[dodo-webhook] subscription.past_due — mark past due for ${customerEmail} (subscription ${data.subscription_id})`,
      );
      break;
    case "credit.added":
    case "credit.deducted":
    case "credit.manual_adjustment":
    case "credit.expired":
    case "credit.rolled_over":
      console.log(
        `[dodo-webhook] ${event.type} — balance for ${customerEmail} now ${data?.balance_after ?? "?"} (entry ${data?.id ?? "?"})`,
      );
      // TODO: refresh credit_balance_cache here once the table lands (Phase 3 follow-up).
      break;
    case "credit.balance_low":
      console.log(
        `[dodo-webhook] credit.balance_low — ${customerEmail} at ${data?.available_balance ?? "?"}; offer a top-up checkout`,
      );
      break;
    case "payment.failed":
    case "subscription.updated":
      console.log(`[dodo-webhook] ${event.type} — ${JSON.stringify(data).slice(0, 300)}`);
      break;
    default:
      console.log(`[dodo-webhook] unhandled type ${event.type} — acknowledged`);
  }
}

/**
 * Core handler, shared by the Edge entry point and the local dev server.
 * `raw` MUST be the exact bytes Dodo sent.
 */
export async function handleWebhook(
  raw: string,
  headers: { "webhook-id": string; "webhook-signature": string; "webhook-timestamp": string },
): Promise<{ status: number; body: Record<string, unknown> }> {
  const webhookKey = process.env.DODO_PAYMENTS_WEBHOOK_KEY;
  if (!webhookKey) {
    return { status: 500, body: { error: "DODO_PAYMENTS_WEBHOOK_KEY is not configured" } };
  }

  let event: any;
  try {
    new Webhook(webhookKey).verify(raw, headers);
    event = JSON.parse(raw);
  } catch (err: any) {
    console.warn("[dodo-webhook] signature verification failed:", err?.message ?? err);
    return { status: 401, body: { error: "Invalid signature" } };
  }

  const webhookId = headers["webhook-id"];
  if (!claimWebhookId(webhookId)) {
    console.log(`[dodo-webhook] duplicate webhook ${webhookId} — ignored`);
    return { status: 200, body: { received: true, duplicate: true } };
  }

  try {
    if (HANDLED_TYPES.has(event?.type)) {
      await fulfil(event);
    } else {
      console.log(`[dodo-webhook] type ${event?.type} not handled — acknowledged`);
    }
    return { status: 200, body: { received: true } };
  } catch (err: any) {
    // Non-2xx tells Dodo to retry, so let failures propagate.
    console.error("[dodo-webhook] processing failed:", err?.message ?? err);
    return { status: 500, body: { error: "Processing failed" } };
  }
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Raw text — never re-serialise a parsed body before verifying.
  const raw = await request.text();

  const result = await handleWebhook(raw, {
    "webhook-id": request.headers.get("webhook-id") ?? "",
    "webhook-signature": request.headers.get("webhook-signature") ?? "",
    "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
  });

  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: { "Content-Type": "application/json" },
  });
}
