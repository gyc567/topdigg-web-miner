/**
 * 回归测试：App.tsx 里注册的每条 SPA 路由，都必须出现在 middleware.ts 的
 * VALID_ROUTES 白名单中。
 *
 * Vercel Edge Middleware 先于静态文件与 rewrite 执行，未命中白名单的路径
 * 会直接返回 404（真实死链），页面在 sitemap/菜单里却仍然存在。
 * 历史事故：/creators、/finance-daily、/tk-radar 都被漏加过。
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = path.resolve(__dirname, "../..");

function extractAppRoutes(): string[] {
  const src = fs.readFileSync(path.join(projectRoot, "src/App.tsx"), "utf8");
  return [...src.matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => m[1]);
}

function extractValidRoutes(): string[] {
  const src = fs.readFileSync(path.join(projectRoot, "middleware.ts"), "utf8");
  const start = src.indexOf("const VALID_ROUTES = new Set([");
  expect(start).toBeGreaterThan(-1);
  const end = src.indexOf("]);", start);
  expect(end).toBeGreaterThan(start);
  return [...src.slice(start, end).matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

function extractStaticPaths(): string[] {
  const src = fs.readFileSync(
    path.join(projectRoot, "scripts/build-routes.mjs"),
    "utf8"
  );
  const start = src.indexOf("const STATIC_PATHS = [");
  expect(start).toBeGreaterThan(-1);
  const end = src.indexOf("];", start);
  expect(end).toBeGreaterThan(start);
  return [...src.slice(start, end).matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

describe("middleware VALID_ROUTES 与 App 路由一致", () => {
  const appRoutes = extractAppRoutes();
  const validRoutes = extractValidRoutes();
  const staticPaths = extractStaticPaths();

  it("App.tsx 至少注册了一条路由", () => {
    expect(appRoutes.length).toBeGreaterThan(0);
  });

  it.each(appRoutes.filter((r) => r !== "*"))("%s 在 middleware 白名单中", (route) => {
    // 带参数路由（如 /blog/:slug）按静态前缀匹配白名单
    const prefix = route.includes(":")
      ? route.slice(0, route.indexOf(":")).replace(/\/$/, "")
      : route;
    expect(validRoutes).toContain(prefix);
  });

  it("/tk-radar 在 middleware 白名单中（2026-12-12 死链回归）", () => {
    expect(validRoutes).toContain("/tk-radar");
  });

  it.each(staticPaths)(
    "预渲染路径 %s 在 middleware 白名单中（否则线上 404，预渲染产物白生成）",
    (path) => {
      expect(validRoutes).toContain(path);
    }
  );
});
