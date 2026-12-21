import { describe, expect, it } from "vitest";
import { singleUnlockFromPayment } from "./single-unlock";

describe("singleUnlockFromPayment", () => {
  it("reads user, section and slug from a single-article payment", () => {
    expect(
      singleUnlockFromPayment({
        type: "payment.succeeded",
        data: {
          metadata: {
            plan: "single",
            user_id: "user_1",
            slug: "xiaohongshu-daihuo-2026",
            section: "money-lab",
          },
        },
      }),
    ).toEqual({
      userId: "user_1",
      section: "money-lab",
      slug: "xiaohongshu-daihuo-2026",
    });
  });

  it("ignores subscriptions, missing slug, and unknown sections", () => {
    expect(singleUnlockFromPayment({ type: "subscription.active", data: {} })).toBeNull();
    expect(
      singleUnlockFromPayment({
        type: "payment.succeeded",
        data: { metadata: { plan: "monthly", user_id: "user_1" } },
      }),
    ).toBeNull();
    expect(
      singleUnlockFromPayment({
        type: "payment.succeeded",
        data: { metadata: { plan: "single", user_id: "user_1", section: "money-lab" } },
      }),
    ).toBeNull();
    expect(
      singleUnlockFromPayment({
        type: "payment.succeeded",
        data: {
          metadata: { plan: "single", user_id: "user_1", slug: "x", section: "blog" },
        },
      }),
    ).toBeNull();
  });
});
