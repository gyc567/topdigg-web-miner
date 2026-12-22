import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import i18n, { bootLanguagePreference } from "./i18n.ts";
import { normalizeLang } from "./lib/locale.ts";
import {
  createChunkRecovery,
  stripCacheBuster,
  clearBudget,
  CACHE_BUSTER_PARAM,
} from "./lib/chunk-recovery.ts";

const LOADING_RE = /Loading|加载中|載入中|読み込み中|Đang tải/;

function mountApp(rootEl: HTMLElement) {
  createRoot(rootEl).render(<App />);
}

function pageReady(rootEl: HTMLElement) {
  if (!rootEl.querySelector("h1")) return false;
  if (rootEl.querySelector(".animate-pulse")) return false;
  return !LOADING_RE.test(rootEl.textContent || "");
}

// createRoot() wipes prerendered HTML and drops the footer (CLS ~0.48 on production).
// Keep that HTML visible until the client tree has a real heading, then swap.
function boot() {
  const rootEl = document.getElementById("root")!;
  if (!rootEl.hasChildNodes()) {
    mountApp(rootEl);
    return;
  }

  const prerenderLang = normalizeLang(document.documentElement.lang);
  const mismatch = Boolean(bootLanguagePreference && bootLanguagePreference !== prerenderLang);
  // A later language swap reflows the page (Money Lab list CLS ~0.65). Hide until the visitor language is ready.
  if (mismatch) document.documentElement.style.visibility = "hidden";

  const shell = document.createElement("div");
  shell.id = "prerender-shell";
  while (rootEl.firstChild) shell.appendChild(rootEl.firstChild);
  rootEl.before(shell);
  rootEl.hidden = true;
  mountApp(rootEl);

  const reveal = () => {
    rootEl.hidden = false;
    shell.remove();
    document.documentElement.style.visibility = "";
  };

  const started = Date.now();
  const finish = () => {
    if (!mismatch) {
      reveal();
      return;
    }
    void Promise.resolve(i18n.changeLanguage(bootLanguagePreference!)).then(() => {
      const switchedAt = Date.now();
      const wait = () => {
        if (pageReady(rootEl) || Date.now() - switchedAt > 3000) reveal();
        else requestAnimationFrame(wait);
      };
      requestAnimationFrame(wait);
    });
  };
  const check = () => {
    if (pageReady(rootEl) || Date.now() - started > 5000) finish();
    else requestAnimationFrame(check);
  };
  requestAnimationFrame(check);
}

boot();

// ---------- Chunk-load error recovery (SOP defense against hash mismatch) ----------
//
// Symptom: 用户浏览器加载了 Vercel CDN 缓存的旧 `index.html`，但 chunk 已被新 build 替换。
//          dynamic import 找不到旧 hash 文件 → 404 → TypeError。
//
//          Vite 在 preloading/dynamic-import 失败时派发 `vite:preloadError` 事件。
//          监听后强制 reload 一次，让浏览器拿到 fresh `index.html`。
//
//          同时兜底 unhandledrejection：覆盖非 Vite 路径 (e.g. asset 加载错)。
//
// 2026-12-03 事故复盘（为什么以前会无限刷新）：
//   旧逻辑「URL 带 _v 就清掉重试锁」→ 每次刷新落地锁就失效 → chunk 一直 404 时
//   就是无限刷新，地址栏 `_v` 时间戳不停跳。
//   现在重试预算跨 reload 存活（sessionStorage），最多刷 3 次就停，
//   并把 `_v` 从时间戳改成递增序号（`_v=1..3`），地址栏最多跳三下。
//   细节与回归测试见 src/lib/chunk-recovery.ts + src/lib/chunk-recovery.test.ts。

const recovery = createChunkRecovery({
  storage: sessionStorage,
  onReload: (url) => window.location.replace(url),
  onGiveUp: () => renderGiveUpNotice(),
  onHealthy: () => cleanUrl(),
});

window.addEventListener("vite:preloadError", (event: Event) => {
  // 只有在确实要刷新时才 preventDefault；预算耗尽时让 Vite 暴露原始错误。
  recovery.handlePreloadError(event);
});

window.addEventListener("unhandledrejection", (event: PromiseRejectionEvent) => {
  recovery.handleRejection(event.reason);
});

// 只有页面真的把 React 挂上去、且本次加载没有 chunk 错误时，才清掉重试预算。
// 注意：绝不能因为「URL 带 _v」就清 —— 那是刷新后的落地点，清了等于没有锁。
requestAnimationFrame(() => {
  requestAnimationFrame(() => recovery.markHealthy());
});

// 健康页面把地址栏上的 cache-buster 摘掉，URL 保持干净。
function cleanUrl() {
  if (!window.location.search.includes(CACHE_BUSTER_PARAM)) return;
  try {
    window.history.replaceState(null, "", stripCacheBuster(window.location.href));
  } catch {
    /* ignore */
  }
}

// 预算耗尽：不再自动刷新，给用户一个可点的兜底条（并说明原因）。
function renderGiveUpNotice() {
  if (document.getElementById("__chunk_giveup__")) return;
  const box = document.createElement("div");
  box.id = "__chunk_giveup__";
  box.setAttribute("role", "alert");
  box.style.cssText = [
    "position:fixed",
    "left:50%",
    "top:24px",
    "transform:translateX(-50%)",
    "z-index:9999",
    "max-width:min(92vw,420px)",
    "padding:14px 16px",
    "border-radius:12px",
    "background:#0f172a",
    "color:#f8fafc",
    "font:14px/1.6 -apple-system,BlinkMacSystemFont,'PingFang SC','Microsoft YaHei',sans-serif",
    "box-shadow:0 12px 32px rgba(15,23,42,.35)",
  ].join(";");
  box.innerHTML =
    '<div style="font-weight:600;margin-bottom:6px">页面版本过旧，资源加载失败</div>' +
    '<div style="opacity:.85">缓存里的文件已经过期。请点下方按钮清掉本地缓存重新加载。</div>';
  const btn = document.createElement("button");
  btn.textContent = "清缓存并重新加载";
  btn.style.cssText = [
    "margin-top:10px",
    "padding:8px 14px",
    "border:0",
    "border-radius:8px",
    "background:#38bdf8",
    "color:#0f172a",
    "font-weight:600",
    "cursor:pointer",
  ].join(";");
  btn.addEventListener("click", () => {
    clearBudget(sessionStorage);
    try {
      sessionStorage.clear();
    } catch {
      /* ignore */
    }
    const u = new URL(stripCacheBuster(window.location.href));
    u.searchParams.set(CACHE_BUSTER_PARAM, "fresh");
    window.location.replace(u.toString());
  });
  box.appendChild(btn);
  document.body.appendChild(box);
}
// ---------- End chunk-load recovery ----------

// 通知 prerender 抓取完成：兼容 vite-plugin-prerender renderAfterDocumentEvent
// CSR 完成后立即 dispatch，配合 i18n + react-helmet-async 已注入 head
function dispatchPrerenderReady() {
  if (typeof document === "undefined") return;
  document.dispatchEvent(new Event("render-event"));
}

if (document.readyState === "complete") {
  // SPA 已经在客户端 hydration 完成
  // 再延迟一帧确保 react-helmet-async 的 effect 完成
  setTimeout(dispatchPrerenderReady, 50);
} else {
  window.addEventListener("load", () => setTimeout(dispatchPrerenderReady, 50));
}
