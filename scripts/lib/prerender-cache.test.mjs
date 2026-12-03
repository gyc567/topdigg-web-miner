/**
 * prerender-cache 单元测试
 *
 * 用临时目录搭建最小项目结构，验证三层 hash 的失效语义：
 * - chrome（代码层）变化 → 所有路由 key 变化
 * - data（列表 meta）变化 → 只有列表/静态路由 key 变化
 * - 路由自身内容变化 → 只有该 detail 路由 key 变化
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  collectFiles,
  hashFiles,
  computeChromeHash,
  computeDataHash,
  computeAssetHash,
  contentFilesForRoute,
  cacheKeyForRoute,
  readCache,
  writeCache,
} from "./prerender-cache.mjs";

let root;
let hashes;

function write(rel, content) {
  const p = path.join(root, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "prerender-cache-test-"));
  // 最小项目结构
  write("src/pages/Index.tsx", "export default function Index() {}");
  write("src/lib/blog-meta.json", JSON.stringify({ posts: [] }));
  write("src/lib/blog-data/post-a.json", JSON.stringify({ slug: "post-a", content: "A" }));
  write("src/lib/blog-data/post-b.json", JSON.stringify({ slug: "post-b", content: "B" }));
  write("content/blog/zh-Hans/post-a.md", "# A");
  write("content/blog/zh-Hans/post-b.md", "# B");
  write("public/content/twitter/tw-a.md", "# tw");
  write("vite.config.ts", "export default {};");
  write("index.html", "<html></html>");
  hashes = { chrome: computeChromeHash(root), data: computeDataHash(root) };
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

describe("collectFiles / hashFiles", () => {
  it("collects files recursively and respects excludeDirs", () => {
    const all = collectFiles(path.join(root, "src"));
    expect(all.length).toBe(4); // Index.tsx + blog-meta.json + 2 per-slug json
    const excluded = collectFiles(path.join(root, "src"), {
      excludeDirs: ["blog-data"],
    });
    expect(excluded.map((f) => path.basename(f))).toEqual(["blog-meta.json", "Index.tsx"]);
  });

  it("hash changes when file content changes", () => {
    const f = path.join(root, "src/pages/Index.tsx");
    const before = hashFiles([f]);
    write("src/pages/Index.tsx", "changed");
    expect(hashFiles([f])).not.toBe(before);
  });
});

describe("computeChromeHash / computeDataHash", () => {
  it("chromeHash ignores generated JSON under src/lib", () => {
    const before = computeChromeHash(root);
    // 修改 per-slug 数据 → chromeHash 不变（数据层不影响代码层）
    write("src/lib/blog-data/post-a.json", JSON.stringify({ slug: "post-a", content: "A2" }));
    expect(computeChromeHash(root)).toBe(before);
    // 修改代码 → chromeHash 变
    write("src/pages/Index.tsx", "export default function Index() { return null; }");
    expect(computeChromeHash(root)).not.toBe(before);
  });

  it("dataHash covers meta JSON at src/lib root", () => {
    const before = computeDataHash(root);
    write("src/lib/blog-meta.json", JSON.stringify({ posts: [{ slug: "new" }] }));
    expect(computeDataHash(root)).not.toBe(before);
  });
});

describe("contentFilesForRoute", () => {
  it("returns per-slug JSON for detail routes", () => {
    const files = contentFilesForRoute(root, "/blog/post-a");
    expect(files.map((f) => path.basename(f))).toEqual(["post-a.json"]);
  });

  it("falls back to content md files when per-slug JSON is missing", () => {
    const files = contentFilesForRoute(root, "/blog/post-b");
    expect(files.map((f) => path.basename(f))).toEqual(["post-b.json"]);
    fs.unlinkSync(path.join(root, "src/lib/blog-data/post-b.json"));
    const fallback = contentFilesForRoute(root, "/blog/post-b");
    expect(fallback.map((f) => path.basename(f))).toEqual(["post-b.md"]);
  });

  it("resolves twitter routes to public content md", () => {
    const files = contentFilesForRoute(root, "/twitter/tw-a");
    expect(files.map((f) => path.basename(f))).toEqual(["tw-a.md"]);
  });

  it("returns [] for static routes", () => {
    expect(contentFilesForRoute(root, "/")).toEqual([]);
    expect(contentFilesForRoute(root, "/about")).toEqual([]);
  });
});

describe("cacheKeyForRoute — invalidation semantics", () => {
  it("same inputs produce the same key", () => {
    const k1 = cacheKeyForRoute(root, "/blog/post-a", hashes);
    const k2 = cacheKeyForRoute(root, "/blog/post-a", hashes);
    expect(k1).toBe(k2);
  });

  it("different routes have different keys", () => {
    expect(cacheKeyForRoute(root, "/blog/post-a", hashes)).not.toBe(
      cacheKeyForRoute(root, "/blog/post-b", hashes)
    );
  });

  it("editing one post only invalidates that post's detail route", () => {
    const beforeA = cacheKeyForRoute(root, "/blog/post-a", hashes);
    const beforeB = cacheKeyForRoute(root, "/blog/post-b", hashes);
    write("src/lib/blog-data/post-a.json", JSON.stringify({ slug: "post-a", content: "A-edited" }));
    const hashes2 = { chrome: computeChromeHash(root), data: computeDataHash(root) };
    expect(cacheKeyForRoute(root, "/blog/post-a", hashes2)).not.toBe(beforeA);
    expect(cacheKeyForRoute(root, "/blog/post-b", hashes2)).toBe(beforeB);
  });

  it("data (meta) changes invalidate static routes but not detail routes", () => {
    const beforeStatic = cacheKeyForRoute(root, "/", hashes);
    const beforeDetail = cacheKeyForRoute(root, "/blog/post-a", hashes);
    write("src/lib/blog-meta.json", JSON.stringify({ posts: [{ slug: "new-post" }] }));
    const hashes2 = { chrome: computeChromeHash(root), data: computeDataHash(root) };
    expect(cacheKeyForRoute(root, "/", hashes2)).not.toBe(beforeStatic);
    expect(cacheKeyForRoute(root, "/blog/post-a", hashes2)).toBe(beforeDetail);
  });

  it("chrome changes invalidate every route", () => {
    const before = {
      static: cacheKeyForRoute(root, "/", hashes),
      detail: cacheKeyForRoute(root, "/blog/post-a", hashes),
    };
    write("src/pages/Index.tsx", "export default function Changed() {}");
    const hashes2 = { chrome: computeChromeHash(root), data: computeDataHash(root) };
    expect(cacheKeyForRoute(root, "/", hashes2)).not.toBe(before.static);
    expect(cacheKeyForRoute(root, "/blog/post-a", hashes2)).not.toBe(before.detail);
  });
});

describe("readCache / writeCache", () => {
  it("round-trips HTML", () => {
    const dir = path.join(root, "cache");
    expect(readCache(dir, "k")).toBeNull();
    writeCache(dir, "k", "<html>hi</html>");
    expect(readCache(dir, "k")).toBe("<html>hi</html>");
  });
});

// ---------------------------------------------------------------------------
// 构建产物层 hash（2026-12-03 线上事故修复）
//
// 预渲染 HTML 里写死了 /assets/index-<hash>.js。构建产物的 hash 变了、
// src 却没变时，旧缓存的 HTML 会指向新部署里已删除的 chunk → 404 →
// 浏览器无限刷新。所以 asset hash 必须进缓存键。
// ---------------------------------------------------------------------------

describe("computeAssetHash", () => {
  it("dist/index.html 不存在时返回空串", () => {
    expect(computeAssetHash(root)).toBe("");
  });

  it("shell 引用的资源名变化 → hash 变化", () => {
    write("dist/index.html", '<script src="/assets/index-AAA.js"></script>');
    const a = computeAssetHash(root);
    write("dist/index.html", '<script src="/assets/index-BBB.js"></script>');
    const b = computeAssetHash(root);
    expect(a).not.toBe(b);
    expect(a.length).toBe(64);
  });

  it("shell 没变、只是新增了别的 chunk（新增文章）→ hash 不变（保住增量缓存）", () => {
    write("dist/index.html", '<script src="/assets/index-AAA.js"></script>');
    const before = computeAssetHash(root);
    write("dist/assets/2026-12-04-new-post-CCC.js", "// new chunk");
    expect(computeAssetHash(root)).toBe(before);
  });

  it("引用顺序不同但集合相同 → hash 不变", () => {
    write("dist/index.html", '<script type="module" src="/assets/index-AAA.js"></script><link rel="stylesheet" href="/assets/index-AAA.css">');
    const a = computeAssetHash(root);
    write("dist/index.html", '<link rel="stylesheet" href="/assets/index-AAA.css"><script type="module" src="/assets/index-AAA.js"></script>');
    expect(computeAssetHash(root)).toBe(a);
  });

  it("modulepreload 链接（预渲染产物会多出来的）不算进来 → hash 稳定不抖动", () => {
    write("dist/index.html", '<script type="module" src="/assets/index-AAA.js"></script>');
    const shell = computeAssetHash(root);
    // 预渲染后的 HTML 多了 Vite 注入的 modulepreload
    write(
      "dist/index.html",
      '<script type="module" src="/assets/index-AAA.js"></script><link rel="modulepreload" href="/assets/Index-BBB.js">',
    );
    expect(computeAssetHash(root)).toBe(shell);
  });
});

describe("cacheKeyForRoute: asset hash 参与缓存键", () => {
  it("产物 hash 变了 → 所有路由的 key 都变（src 没变也必须失效）", () => {
    write("dist/index.html", '<script src="/assets/index-AAA.js"></script>');
    const h1 = { ...hashes, asset: computeAssetHash(root) };
    const beforeStatic = cacheKeyForRoute(root, "/", h1);
    const beforeDetail = cacheKeyForRoute(root, "/blog/post-a", h1);

    // 只换构建产物，src 一个字都不动
    write("dist/index.html", '<script src="/assets/index-ZZZ.js"></script>');
    const h2 = { ...hashes, asset: computeAssetHash(root) };

    expect(cacheKeyForRoute(root, "/", h2)).not.toBe(beforeStatic);
    expect(cacheKeyForRoute(root, "/blog/post-a", h2)).not.toBe(beforeDetail);
  });

  it("没有 asset 字段时（老调用方）缓存键仍可用", () => {
    expect(typeof cacheKeyForRoute(root, "/", hashes)).toBe("string");
    expect(cacheKeyForRoute(root, "/", hashes)).toHaveLength(64);
  });
});
