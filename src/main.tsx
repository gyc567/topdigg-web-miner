import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const root = createRoot(document.getElementById("root")!);
root.render(<App />);

// ---------- Chunk-load error recovery (SOP defense against hash mismatch) ----------
//
// Symptom: 用户浏览器加载了 Vercel CDN 缓存的旧 `index.html`，但 chunk 已被新 build 替换。
//          dynamic import 找不到旧 hash 文件 → 404 → TypeError。
//
//          Vite 在 preloading/dynamic-import 失败时派发 `vite:preloadError` 事件。
//          监听后强制 reload 一次，让浏览器拿到 fresh `index.html`。
//
//          同时兜底 unhandledrejection：覆盖非 Vite 路径 (e.g. asset 加载错)。

const RELOAD_LOCK_KEY = "__chunk_reload__";
// 60 秒窗口内最多自动刷新 2 次；仍失败说明是服务端/缓存问题，刷新无用，停止。
const MAX_RELOADS = 2;
const RELOAD_WINDOW_MS = 60_000;

function readReloadState(): { count: number; first: number } {
  try {
    const raw = sessionStorage.getItem(RELOAD_LOCK_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (typeof s?.count === "number" && typeof s?.first === "number") return s;
    }
  } catch {
    /* ignore corrupt state */
  }
  return { count: 0, first: Date.now() };
}

// 返回 true = 将执行 reload；false = 已达上限，放弃（让错误正常暴露）。
// 计数器必须跨 reload 存活——绝不能在「URL 带 _v」时清除它，
// 否则刷新后锁立即失效，chunk 持续 404 时就是无限刷新循环。
function reloadOnce(reason: string): boolean {
  let state = readReloadState();
  if (Date.now() - state.first > RELOAD_WINDOW_MS) {
    state = { count: 0, first: Date.now() };
  }
  if (state.count >= MAX_RELOADS) {
    console.error(
      `[chunk-error] giving up after ${state.count} reloads within ${RELOAD_WINDOW_MS / 1000}s: ${reason}`,
    );
    return false;
  }
  sessionStorage.setItem(
    RELOAD_LOCK_KEY,
    JSON.stringify({ count: state.count + 1, first: state.first }),
  );
  // 用 query 戳破 HTTP cache（即使有 max-age=0 + must-revalidate 也兜底）
  const url = new URL(window.location.href);
  url.searchParams.set("_v", String(Date.now()));
  console.warn(`[chunk-error] reload #${state.count + 1}/${MAX_RELOADS}: ${reason}`);
  window.location.replace(url.toString());
  return true;
}

window.addEventListener("vite:preloadError", (event: Event) => {
  // Only suppress Vite's default error if we're going to recover;
  // once the retry budget is exhausted we let Vite surface the original
  // error (helpful for debugging instead of a silent dead page).
  if (!reloadOnce("vite:preloadError")) return;
  event.preventDefault();
});

window.addEventListener("unhandledrejection", (event: PromiseRejectionEvent) => {
  const reason = event.reason;
  const msg = reason instanceof Error ? reason.message : String(reason);
  // 命中典型 chunk-load 失败信息
  if (/Failed to fetch dynamically imported module|Loading chunk|Importing a module script failed/i.test(msg)) {
    reloadOnce("unhandledrejection");
  }
});

// 只有在页面真正健康加载后才清除重试计数（给未来的真实故障留恢复余量）。
// 注意：不能在「URL 带 _v」时清——那是刷新后的落地点，清了等于没有锁。
window.addEventListener("load", () => {
  setTimeout(() => sessionStorage.removeItem(RELOAD_LOCK_KEY), 5_000);
});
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
