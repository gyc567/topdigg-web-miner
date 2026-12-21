import { beforeEach, describe, expect, it, vi } from "vitest";
import { INVITE_STORAGE_KEY } from "./constants";
import { clearStoredInvite, rememberInviteFromSearch, storedInviteCode } from "./client";

describe("invite client storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("stores invite from the query string", () => {
    rememberInviteFromSearch("?invite=abc23456");
    expect(storedInviteCode()).toBe("abc23456");
    expect(localStorage.getItem(INVITE_STORAGE_KEY)).toBe("abc23456");
  });

  it("ignores a search string without invite", () => {
    rememberInviteFromSearch("?lang=en");
    expect(storedInviteCode()).toBeNull();
  });

  it("clears the stored code", () => {
    rememberInviteFromSearch("?invite=abc23456");
    clearStoredInvite();
    expect(storedInviteCode()).toBeNull();
  });
});
