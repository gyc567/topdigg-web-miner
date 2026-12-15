import { describe, expect, it } from "vitest";
import { DODO_PLANS, isDodoPlan } from "./dodo-plans";

describe("isDodoPlan", () => {
  it("accepts the three allowlisted slugs", () => {
    for (const plan of DODO_PLANS) expect(isDodoPlan(plan)).toBe(true);
  });

  it("rejects anything the browser could invent", () => {
    expect(isDodoPlan("lifetime")).toBe(false);
    expect(isDodoPlan("")).toBe(false);
    expect(isDodoPlan(null)).toBe(false);
    expect(isDodoPlan({ plan: "monthly" })).toBe(false);
  });
});
