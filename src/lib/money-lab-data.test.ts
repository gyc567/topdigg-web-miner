import { afterEach, describe, expect, it, vi } from "vitest";
import { moneyLabDataSource } from "./money-lab-data";

describe("MoneyLabDataSource", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads one public teaser without article bodies", async () => {
    const teaser = await moneyLabDataSource.getPostTeaser("xiaohongshu-daihuo-2026");
    expect(teaser?.slug).toBe("xiaohongshu-daihuo-2026");
    expect(teaser).not.toHaveProperty("content");
    expect(String(teaser?.title?.["zh-Hans"] ?? teaser?.title)).toMatch(/小红书带货/);
  });

  it("does not expose a missing slug teaser", async () => {
    await expect(moneyLabDataSource.getPostTeaser("no-such-slug")).resolves.toBeUndefined();
  });

  it("returns undefined when the catalog API denies access", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 401 }));
    await expect(moneyLabDataSource.getCatalog()).resolves.toBeUndefined();
  });

  it("returns catalog posts when the reader is entitled", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ posts: [{ slug: "xiaohongshu-daihuo-2026", title: "t" }] }),
      }),
    );
    const posts = await moneyLabDataSource.getCatalog();
    expect(posts?.[0]?.slug).toBe("xiaohongshu-daihuo-2026");
  });

  it("returns undefined when the content API denies access", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 401 }));
    await expect(moneyLabDataSource.getPostWithContent("xiaohongshu-daihuo-2026")).resolves.toBeUndefined();
  });

  it("returns API JSON when the reader is entitled", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ slug: "xiaohongshu-daihuo-2026", content: { "zh-Hans": "body" } }),
      }),
    );
    const post = await moneyLabDataSource.getPostWithContent("xiaohongshu-daihuo-2026");
    expect(post?.slug).toBe("xiaohongshu-daihuo-2026");
  });
});
