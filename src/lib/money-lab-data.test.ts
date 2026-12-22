import { afterEach, describe, expect, it, vi } from "vitest";
import { moneyLabDataSource } from "./money-lab-data";

describe("MoneyLabDataSource", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lists metadata without requiring article bodies", () => {
    const posts = moneyLabDataSource.getPosts();
    expect(posts.length).toBeGreaterThan(0);
    expect(posts[0]).not.toHaveProperty("content");
  });

  it("keeps the English Paddle title on the English metadata", async () => {
    const posts = await moneyLabDataSource.getPostsLocalized("en");
    const paddle = posts.find((post) => post.slug === "paddle-payoneer-full-guide-2026");
    expect(paddle?.title).toMatch(/Paddle \+ Payoneer/);
    expect(paddle?.title).not.toMatch(/注册/);
    const photocraft = posts.find((post) => post.slug === "photocraft-rust-photoshop-alternative");
    expect(photocraft?.title).toMatch(/Pure-Rust/);
  });

  it("keeps PhotoCraft titles localized for ja, vi, and zh-Hant", async () => {
    const ja = await moneyLabDataSource.getPostsLocalized("ja");
    const vi = await moneyLabDataSource.getPostsLocalized("vi");
    const hant = await moneyLabDataSource.getPostsLocalized("zh-Hant");
    const pick = (posts: { slug: string; title: string }[]) =>
      posts.find((post) => post.slug === "photocraft-rust-photoshop-alternative");
    expect(pick(ja)?.title).toMatch(/アーキテクチャ|Agent/);
    expect(pick(ja)?.title).not.toMatch(/开源替代/);
    expect(pick(vi)?.title).toMatch(/Thay thế Photoshop|thuần Rust/i);
    expect(pick(vi)?.title).not.toMatch(/开源替代/);
    expect(pick(hant)?.title).toMatch(/開源替代|純 Rust/);
    expect(pick(hant)?.title).not.toMatch(/纯Rust实现/);
  });

  it("returns undefined when the content API denies access", async () => {
    const slug = moneyLabDataSource.getPosts()[0]?.slug;
    expect(slug).toBeTruthy();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 401 }),
    );
    await expect(moneyLabDataSource.getPostWithContent(slug!)).resolves.toBeUndefined();
  });

  it("returns API JSON when the reader is entitled", async () => {
    const slug = moneyLabDataSource.getPosts()[0]?.slug;
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ slug, content: { "zh-Hans": "body" } }),
      }),
    );
    const post = await moneyLabDataSource.getPostWithContent(slug!);
    expect(post?.slug).toBe(slug);
  });
});
