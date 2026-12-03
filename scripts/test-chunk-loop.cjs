#!/usr/bin/env node
/**
 * 端到端验证：chunk 加载失败时的「自动刷新」行为。
 *
 * 复现 2026-12-03 线上事故的机制：
 *   页面引用的 chunk 404 → 浏览器抛 vite:preloadError → 兜底逻辑 reload
 *   并往 URL 追加 `_v`。旧版逻辑「URL 带 _v 就清掉重试锁」→ 无限刷新，
 *   地址栏数字狂跳。
 *
 * 本脚本起一个本地静态服务，同一份「坏 chunk」分别用：
 *   A. 旧版逻辑（git 里 ecd5192 之前那版，行为等价复刻）
 *   B. 新版逻辑（真编译 src/lib/chunk-recovery.ts，不是手抄）
 * 各跑一次真实 Chrome，比较导航次数与 URL 里的 _v 值。
 *
 * 期望：A 导航次数远超预算（无限循环）；B 最多刷 MAX_RELOADS 次并给出提示。
 */
const { execFileSync } = require("node:child_process");
const http = require("node:http");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const puppeteer = require("puppeteer");

const ROOT = path.resolve(__dirname, "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "chunk-loop-"));

// ---------- 1. 编译新版恢复逻辑 ----------
const bundle = path.join(tmp, "chunk-recovery.iife.js");
execFileSync(
  "npx",
  [
    "esbuild",
    path.join(ROOT, "src/lib/chunk-recovery.ts"),
    "--bundle",
    "--format=iife",
    "--global-name=ChunkRecovery",
    "--outfile=" + bundle,
  ],
  { cwd: ROOT, stdio: "inherit" },
);

// ---------- 2. 两版入口 ----------
const OLD_ENTRY = `
// 旧版逻辑（等价复刻 ecd5192 之前的实现）
(function () {
  var LOCK = "__chunk_reload__";
  function reloadOnce(reason) {
    // 旧 bug：落地时（URL 带 _v）清掉锁 → 每次刷新锁都失效 → 无限刷新
    if (sessionStorage.getItem(LOCK) === "1") return;
    sessionStorage.setItem(LOCK, "1");
    var url = new URL(window.location.href);
    url.searchParams.set("_v", String(Date.now()));
    window.location.replace(url.toString());
  }
  window.addEventListener("vite:preloadError", function (e) {
    if (location.search.includes("_v")) sessionStorage.removeItem(LOCK);
    reloadOnce("vite:preloadError");
  });
})();
`;

const NEW_ENTRY = `
(function () {
  var recovery = ChunkRecovery.createChunkRecovery({
    storage: sessionStorage,
    onReload: function (url) { window.location.replace(url); },
    onGiveUp: function () {
      var box = document.createElement("div");
      box.id = "__chunk_giveup__";
      box.textContent = "give-up-notice";
      document.body.appendChild(box);
    },
    onHealthy: function () {},
  });
  window.addEventListener("vite:preloadError", function (e) {
    recovery.handlePreloadError(e);
  });
  window.addEventListener("unhandledrejection", function (e) {
    recovery.handleRejection(e.reason);
  });
})();
`;

// 页面：主 chunk 正常加载，但有一个必然 404 的动态 import
function pageHtml(entryFile) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>t</title></head>
<body><div id="root"></div>
<script src="/assets/chunk-recovery.js"></script>
<script src="/assets/${entryFile}"></script>
<script type="module">
  // Vite 的 preload helper 在动态 import 失败时会派发 vite:preloadError，
  // 这里手工复刻同样的触发条件（生产环境由 Vite 派发）。
  import("/assets/missing-chunk-" + Math.random().toString(36).slice(2) + ".js").catch(function () {});
  setTimeout(function () {
    window.dispatchEvent(new Event("vite:preloadError"));
  }, 30);
</script>
</body></html>`;
}

fs.mkdirSync(path.join(tmp, "assets"), { recursive: true });
fs.writeFileSync(path.join(tmp, "assets", "old.js"), OLD_ENTRY);
fs.writeFileSync(path.join(tmp, "assets", "new.js"), NEW_ENTRY);
fs.copyFileSync(bundle, path.join(tmp, "assets", "chunk-recovery.js"));
fs.writeFileSync(path.join(tmp, "old.html"), pageHtml("old.js"));
fs.writeFileSync(path.join(tmp, "new.html"), pageHtml("new.js"));

// ---------- 3. 静态服务 ----------
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/old.html") {
    res.writeHead(200, { "content-type": "text/html" });
    return res.end(fs.readFileSync(path.join(tmp, "old.html")));
  }
  if (url.pathname === "/new.html") {
    res.writeHead(200, { "content-type": "text/html" });
    return res.end(fs.readFileSync(path.join(tmp, "new.html")));
  }
  if (url.pathname === "/assets/chunk-recovery.js") {
    res.writeHead(200, { "content-type": "text/javascript" });
    return res.end(fs.readFileSync(path.join(tmp, "assets", "chunk-recovery.js")));
  }
  if (url.pathname === "/assets/old.js" || url.pathname === "/assets/new.js") {
    res.writeHead(200, { "content-type": "text/javascript" });
    return res.end(fs.readFileSync(path.join(tmp, url.pathname.slice(1))));
  }
  // 其余（含缺失的 chunk）一律 404
  res.writeHead(404, { "content-type": "text/plain" });
  res.end("Not Found");
});

function listen() {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}

async function run(page, label) {
  const browser = await puppeteer.launch({ headless: "new", args: ["--no-sandbox"] });
  const p = await browser.newPage();
  const navs = [];
  p.on("framenavigated", (f) => {
    if (f === p.mainFrame()) navs.push(f.url());
  });
  try {
    await p.goto(`http://127.0.0.1:${port}/${page}`, { waitUntil: "domcontentloaded", timeout: 20000 });
  } catch {
    /* 刷新循环会打断 goto，忽略 */
  }
  await new Promise((r) => setTimeout(r, 12000));
  let gaveUp = false;
  try {
    gaveUp = await p.evaluate(() => !!document.getElementById("__chunk_giveup__"));
  } catch {
    // 刷新循环中上下文被销毁：说明还在刷，说明没有封顶
    gaveUp = false;
  }
  await browser.close();
  const vs = navs.map((u) => new URL(u).searchParams.get("_v"));
  console.log(`\n[${label}] 导航次数=${navs.length}`);
  console.log(`[${label}] _v 序列=${JSON.stringify(vs)}`);
  console.log(`[${label}] 出现放弃提示=${gaveUp}`);
  return { navs: navs.length, vs, gaveUp };
}

let port;
(async () => {
  port = await listen();
  const oldRes = await run("old.html", "旧逻辑");
  const newRes = await run("new.html", "新逻辑");

  console.log("\n================ 判定 ================");
  const oldInfinite = oldRes.navs > 6;
  const newBounded = newRes.navs <= 4 && newRes.gaveUp;
  const newCounter = newRes.vs.filter((v) => v !== null).join(",") === "1,2,3";

  console.log(`旧逻辑是否无限刷新 (>6 次导航): ${oldInfinite ? "是 ✓ 复现成功" : "否 ✗"}`);
  console.log(`新逻辑是否封顶 (≤4 次导航且有提示): ${newBounded ? "是 ✓" : "否 ✗"}`);
  console.log(`新逻辑 _v 是否为 1,2,3 递增序号: ${newCounter ? "是 ✓" : "否 ✗"}`);

  server.close();
  fs.rmSync(tmp, { recursive: true, force: true });

  if (!oldInfinite || !newBounded || !newCounter) {
    console.log("\n❌ 端到端验证未通过");
    process.exit(1);
  }
  console.log("\n✅ 端到端验证通过：旧逻辑无限刷新已复现，新逻辑封顶 3 次并给出提示");
})().catch((e) => {
  console.error(e);
  server.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(1);
});
