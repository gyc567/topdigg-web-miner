import { describe, expect, it } from "vitest";
import { ARTICLE_UNLOCK_CREDITS, PAYWALL_SECTIONS, isPaywalled } from "./paywall";

describe("paywall switches", () => {
  it("gates ai-daily and money-lab and leaves the other sections public", () => {
    expect(isPaywalled("ai-daily")).toBe(true);
    expect(isPaywalled("money-lab")).toBe(true);
    for (const section of Object.keys(PAYWALL_SECTIONS)) {
      if (section === "ai-daily" || section === "money-lab") continue;
      expect(isPaywalled(section)).toBe(false);
    }
  });

  it("does not treat an unknown section as gated", () => {
    expect(isPaywalled("checkout")).toBe(false);
    expect(isPaywalled("")).toBe(false);
  });

  it("charges a fixed credit cost per article", () => {
    expect(ARTICLE_UNLOCK_CREDITS).toBe(20);
  });
});
