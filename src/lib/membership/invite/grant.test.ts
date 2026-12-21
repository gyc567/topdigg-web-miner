import { describe, expect, it } from "vitest";
import { hasActiveInviteAccess, inviteAccessUntil, shouldGrantInviteAccess } from "./grant";

describe("invite grant rules", () => {
  it("grants once three invitees are verified", () => {
    expect(shouldGrantInviteAccess(2, false)).toBe(false);
    expect(shouldGrantInviteAccess(3, false)).toBe(true);
    expect(shouldGrantInviteAccess(4, false)).toBe(true);
  });

  it("does not grant again after the first 7-day grant", () => {
    expect(shouldGrantInviteAccess(3, true)).toBe(false);
    expect(shouldGrantInviteAccess(6, true)).toBe(false);
  });

  it("treats accessUntil in the future as active", () => {
    const now = new Date("2026-12-21T00:00:00Z");
    expect(hasActiveInviteAccess(new Date("2026-12-22T00:00:00Z"), now)).toBe(true);
    expect(hasActiveInviteAccess("2026-12-20T00:00:00Z", now)).toBe(false);
    expect(hasActiveInviteAccess(null, now)).toBe(false);
  });

  it("adds seven days to the grant start", () => {
    const from = new Date("2026-12-21T00:00:00Z");
    expect(inviteAccessUntil(from).toISOString()).toBe("2026-12-28T00:00:00.000Z");
  });
});
