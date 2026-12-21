import { beforeEach, describe, expect, it, vi } from "vitest";
import { INVITE_STORAGE_KEY } from "./constants";
import { claimStoredInvite, storedInviteCode } from "./client";

describe("claimStoredInvite", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("posts the stored code and clears it on success", async () => {
    localStorage.setItem(INVITE_STORAGE_KEY, "abc23456");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);
    await claimStoredInvite();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/invite",
      expect.objectContaining({ method: "POST" }),
    );
    expect(storedInviteCode()).toBeNull();
  });

  it("does nothing when no invite is stored", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await claimStoredInvite();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
