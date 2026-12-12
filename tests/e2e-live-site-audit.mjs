// E2E 审计（HTTP 层）：线上全量链接健康度
//
// Usage:
//   E2E_BASE=https://www.topdigg.com node tests/e2e-live-site-audit.mjs
//
// 断言：
//   1. sitemap 里的每个 URL 都返回 200
//   2. 预渲染静态路径（scripts/build-routes.mjs STATIC_PATHS）返回 200 且是真实页面
//   3. 主菜单链接（src/config/site.ts nav href）返回 200
//   4. 随机垃圾 URL 返回 404（Vercel Edge Middleware 的真 404 仍在生效）
//   5. 预警：sitemap URL 若返回的是首页 index.html（SSR fallback），说明该页没有预渲染产物
//
// 退出码：0 = 全部通过；1 = 有断言失败

import fs from 'node:fs';
import path from 'node:path';

const BASE = (process.env.E2E_BASE || 'https://www.topdigg.com').replace(/\/$/, '');
const projectRoot = path.resolve(import.meta.dirname, '..');

const failures = [];
const warnings = [];
let checks = 0;

function assert(cond, msg) {
  checks++;
  if (!cond) {
    failures.push(msg);
    console.log(`  FAIL ${msg}`);
  } else {
    console.log(`  PASS ${msg}`);
  }
}

async function get(url) {
  const res = await fetch(url, { redirect: 'follow', headers: { 'user-agent': 'topdigg-e2e-audit' } });
  const body = await res.text();
  return {
    status: res.status,
    contentType: res.headers.get('content-type') || '',
    body,
    url: res.url,
  };
}

async function pool(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (true) {
        const i = next++;
        if (i >= items.length) return;
        results[i] = await worker(items[i], i);
      }
    })
  );
  return results;
}

function readSitemapUrls() {
  const xml = fs.readFileSync(path.join(projectRoot, 'public/sitemap.xml'), 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

function readStaticPaths() {
  const src = fs.readFileSync(path.join(projectRoot, 'scripts/build-routes.mjs'), 'utf8');
  const start = src.indexOf('const STATIC_PATHS = [');
  const end = src.indexOf('];', start);
  return [...src.slice(start, end).matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

function readNavHrefs() {
  const src = fs.readFileSync(path.join(projectRoot, 'src/config/site.ts'), 'utf8');
  return [...new Set([...src.matchAll(/href:\s*"(\/[^"]*)"/g)].map((m) => m[1]))];
}

const toWww = (u) => u.replace(/^https:\/\/topdigg\.com/, BASE).replace(/^http:\/\/topdigg\.com/, BASE);

(async () => {
  console.log(`\n=== E2E HTTP audit @ ${BASE} ===`);

  // 首页指纹：用于识别“SPA fallback 页面”（内容与首页完全一致 = 没有预渲染产物）
  const home = await get(`${BASE}/`);
  console.log(`\n[0] 首页指纹: status=${home.status} len=${home.body.length}`);

  console.log(`\n[1] sitemap 全量 URL`);
  const sitemapUrls = readSitemapUrls().map(toWww);
  console.log(`  共 ${sitemapUrls.length} 条`);
  const sitemapResults = await pool(sitemapUrls, 12, (u) => get(u));
  const bad = sitemapResults
    .map((r, i) => ({ url: sitemapUrls[i], ...r }))
    .filter((r) => r.status !== 200);
  assert(bad.length === 0, `sitemap 全部 URL 返回 200（异常 ${bad.length} 条）`);
  bad.slice(0, 20).forEach((r) => console.log(`    - ${r.status} ${r.url}`));
  const fallbackPages = sitemapResults
    .map((r, i) => ({ url: sitemapUrls[i], ...r }))
    .filter((r) => r.status === 200 && r.url.replace(/\/$/, '') !== BASE && r.body === home.body);
  if (fallbackPages.length) {
    warnings.push(`${fallbackPages.length} 条 sitemap URL 返回的是首页 index.html（缺预渲染产物）`);
    fallbackPages.slice(0, 10).forEach((r) => console.log(`    ~ ${r.url}`));
  }

  console.log(`\n[2] 预渲染静态路径`);
  const staticPaths = readStaticPaths();
  const staticResults = await pool(staticPaths, 8, (p) => get(`${BASE}${p}`));
  staticResults.forEach((r, i) => {
    const p = staticPaths[i];
    assert(r.status === 200, `${p} 返回 200（实际 ${r.status}）`);
    assert(r.contentType.includes('text/html'), `${p} 是 HTML（实际 ${r.contentType}）`);
    assert(r.body.trim() !== 'Not Found', `${p} 不是 middleware 的真 404`);
  });

  console.log(`\n[3] 主菜单链接`);
  const navHrefs = readNavHrefs();
  const navResults = await pool(navHrefs, 8, (p) => get(`${BASE}${p}`));
  navResults.forEach((r, i) => {
    assert(r.status === 200, `菜单 ${navHrefs[i]} 返回 200（实际 ${r.status}）`);
  });

  console.log(`\n[4] 垃圾 URL 仍应是 404`);
  const junk = await get(`${BASE}/zzz-e2e-junk-${Date.now()}`);
  assert(junk.status === 404, `随机路径返回 404（实际 ${junk.status}）`);

  console.log(`\n[5] 首页内链`);
  // 只抓站内链接：单斜杠开头，排除协议相对地址（//cdn...）与外链
  const homeLinks = [
    ...new Set(
      [...home.body.matchAll(/href="(\/[^"#?]*)"/g)]
        .map((m) => m[1])
        .filter((p) => !p.startsWith('//'))
    ),
  ];
  console.log(`  共 ${homeLinks.length} 条`);
  const homeLinkResults = await pool(homeLinks, 8, (p) => get(`${BASE}${p}`));
  const deadLinks = homeLinkResults.map((r, i) => ({ p: homeLinks[i], ...r })).filter((r) => r.status !== 200);
  assert(deadLinks.length === 0, `首页内链全部可达（死链 ${deadLinks.length} 条）`);
  deadLinks.forEach((d) => console.log(`    - ${d.status} ${d.p}`));

  console.log(`\n========================================`);
  console.log(`断言数: ${checks}  失败: ${failures.length}  预警: ${warnings.length}`);
  warnings.forEach((w) => console.log(`  ~ ${w}`));
  if (failures.length) {
    console.log('\nFAILURES:');
    failures.forEach((f) => console.log(`  - ${f}`));
    process.exit(1);
  }
  console.log('\nALL HTTP ASSERTIONS PASSED');
})();
