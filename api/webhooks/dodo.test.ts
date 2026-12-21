/**
 * Dodo webhook verification.
 *   missing key → 500
 *   bad signature → 401
 *   valid event → 200, a replay of the same webhook-id is a duplicate
 */
import { beforeEach, describe, expect, it } from "vitest";
import { Webhook } from "standardwebhooks";
import { handleWebhook } from "./dodo";

const SECRET = `whsec_${Buffer.from("topdigg-webhook-test-key!!").toString("base64")}`;

function signed(payload: string, id: string) {
  const wh = new Webhook(SECRET);
  const timestamp = new Date();
  return {
    "webhook-id": id,
    "webhook-signature": wh.sign(id, timestamp, payload),
    "webhook-timestamp": String(Math.floor(timestamp.getTime() / 1000)),
  };
}

beforeEach(() => {
  process.env.DODO_PAYMENTS_WEBHOOK_KEY = SECRET;
});

describe("handleWebhook", () => {
  it("refuses to run when the webhook key is missing", async () => {
    delete process.env.DODO_PAYMENTS_WEBHOOK_KEY;
    const raw = '{"type":"payment.succeeded"}';
    const result = await handleWebhook(raw, signed(raw, "msg_missing_key"));
    expect(result.status).toBe(500);
  });

  it("rejects a bad signature", async () => {
    const raw = '{"type":"payment.succeeded","data":{}}';
    const headers = signed(raw, "msg_bad_sig");
    headers["webhook-signature"] = "v1,not-a-real-signature";
    const result = await handleWebhook(raw, headers);
    expect(result.status).toBe(401);
    expect(result.body).toEqual({ error: "Invalid signature" });
  });

  it("accepts a signed payment.succeeded event", async () => {
    const raw = JSON.stringify({
      type: "payment.succeeded",
      data: { payment_id: "pay_1", customer: { email: "member@example.com" }, metadata: { plan: "monthly" } },
    });
    const result = await handleWebhook(raw, signed(raw, "msg_paid_1"));
    expect(result).toEqual({ status: 200, body: { received: true } });
  });

  it("acknowledges a replay of the same webhook-id without processing it twice", async () => {
    const raw = JSON.stringify({ type: "subscription.active", data: { subscription_id: "sub_1" } });
    const headers = signed(raw, "msg_replay_1");
    expect(await handleWebhook(raw, headers)).toEqual({ status: 200, body: { received: true } });
    expect(await handleWebhook(raw, headers)).toEqual({
      status: 200,
      body: { received: true, duplicate: true },
    });
  });
});
