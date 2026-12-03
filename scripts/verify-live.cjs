#!/usr/bin/env node
/**
 * 线上验收：_v 无限刷新修复。
 *
 * 检查四件事：
 *   1. 主域 / www 的 HTML 是否新鲜（不再命中 24 小时前的陈旧缓存）
 *   2. HTML 是否带 Vercel-CDN-Cache-Control（边缘不再缓存 HTML）
 *   3. 主域是否 301 到 www（跳转规则不再被陈旧缓存挡住）
 *   4. 真实浏览器访问：导航次数、URL 里的 _v、是否有失败资源、页面是否渲染
 */
const puppeteer = require("puppeteer");

const URLS = ["https://topdigg.com/?_v=1796305864468", "https://www.topdigg.com/?_v=1796305864468"];

async function head(url) {
  const res = await fetch(url, { redirect: "manual" });
  return {
    status: res.status,
    location: res.headers.get("location"),
    age: res.headers.get("age"),
    cache: res.headers.get("x-vercel-cache"),
    cdn: res.headers.get("vercel-cdn-cache-control"),
    lastModified: res.headers.get("last-modified"),
    etag: res.headers.get("etag"),
  };
}

async function visit(url, waitMs = 20000) {
  const browser = await puppeteer.launch({ headless: "new", args: ["--no-sandbox"] });
  const page = await browser.newPage();
  const navs = [];
  const failed = [];
  const errors = [];
  page.on("framenavigated", (f) => {
    if (f === page.mainFrame()) navs.push(f.url());
  });
  page.on("requestfailed", (r) => failed.push(`${r.failure()?.errorText} ${r.url()}`));
  page.on("response", (r) => {
    if (r.status() >= 400) failed.push(`HTTP ${r.status()} ${r.url()}`);
  });
  page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 120)));
  try {
    await page.goto(url, { waitUntil: "networkidle2", timeout: 45000 });
  } catch (e) {
    errors.push("goto: " + e.message.slice(0, 80));
  }
  await new Promise((r) => setTimeout(r, waitMs));
  let rendered = 0;
  try {
    rendered = await page.evaluate(() => document.querySelectorAll("#root *").length);
  } catch {
    /* 页面正在导航 */
  }
  const vs = navs.map((u) => new URL(u).searchParams.get("_v"));
  await browser.close();
  return { navs: navs.length, vs, failed: [...new Set(failed)], errors, rendered };
}

(async () => {
  console.log("========== 1. HTTP 响应头 ==========");
  for (const u of ["https://topdigg.com/", "https://www.topdigg.com/"]) {
    const h = await head(u);
    console.log(`\n${u}`);
    console.log(`  status=${h.status} location=${h.location ?? "-"}`);
    console.log(`  age=${h.age ?? "-"} x-vercel-cache=${h.cache ?? "-"}`);
    console.log(`  last-modified=${h.lastModified ?? "-"}`);
    console.log(`  Vercel-CDN-Cache-Control=${h.cdn ?? "(未设置)"}`);
  }

  console.log("\n========== 2. 资源缓存（应保持 immutable）==========");
  const html = await (await fetch("https://www.topdigg.com/")).text();
  const main = (html.match(/\/assets\/index-[^"]+\.js/) || [])[0];
  if (main) {
    const h = await head("https://www.topdigg.com" + main);
    console.log(`  ${main} → status=${h.status} cache=${h.cache} cdn=${h.cdn ?? "-"}`);
  }

  console.log("\n========== 3. 真实浏览器访问 ==========");
  for (const u of URLS) {
    const r = await visit(u);
    console.log(`\n${u}`);
    console.log(`  导航次数=${r.navs}`);
    console.log(`  _v 序列=${JSON.stringify(r.vs)}`);
    console.log(`  渲染出的 DOM 节点数=${r.rendered}`);
    console.log(`  失败资源=${r.failed.length}${r.failed.length ? " → " + r.failed.slice(0, 3).join(" ; ") : ""}`);
    console.log(`  页面 JS 错误=${r.errors.length}${r.errors.length ? " → " + r.errors.slice(0, 2).join(" ; ") : ""}`);
    const loop = r.navs > 4;
    console.log(`  是否仍在无限刷新=${loop ? "是 ✗" : "否 ✓"}`);
  }
})();
