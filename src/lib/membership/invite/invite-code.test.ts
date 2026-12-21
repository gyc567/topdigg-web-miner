import { describe, expect, it } from "vitest";
import { generateInviteCode, normalizeInviteCode } from "./invite-code";

describe("invite codes", () => {
  it("generates an 8-character lowercase code", () => {
    const code = generateInviteCode();
    expect(code).toMatch(/^[a-z0-9]{8}$/);
  });

  it("normalizes and rejects invalid codes", () => {
    expect(normalizeInviteCode(" AbC23456 ")).toBe("abc23456");
    expect(normalizeInviteCode("no")).toBeNull();
    expect(normalizeInviteCode("bad code!")).toBeNull();
    expect(normalizeInviteCode(12)).toBeNull();
  });
});
