/**
 * Chunk 加载失败恢复的回归测试。
 *
 * 事故背景（2026-12-03 线上）：Vercel CDN 命中 24 小时前的旧 index.html，
 * 旧 HTML 引用已被删除的 chunk → 404 → 兜底逻辑 reload 并往 URL 追加 `_v`。
 * 旧版「URL 带 _v 就清锁」导致无限刷新，地址栏时间戳狂跳。
 *
 * 这里直接测生产模块 src/lib/chunk-recovery.ts（不是复制一份逻辑的镜像），
 * 覆盖三条铁律：
 *   1. 重试预算跨 reload 存活；
 *   2. 只有页面真健康才清预算；
 *   3. 预算耗尽后不再自动刷新。
 */
import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  createChunkRecovery,
  consumeBudget,
  readBudget,
  clearBudget,
  isChunkError,
  withCacheBuster,
  stripCacheBuster,
  RELOAD_BUDGET_KEY,
  MAX_RELOADS,
  CHUNK_ERROR_RE,
} from "./chunk-recovery.ts";

function memStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    _map: map,
  };
}

beforeEach(() => {
  sessionStorage.clear();
});

// =====================================================================
// 纯函数
// =====================================================================

describe("budget helpers", () => {
  it("consumeBudget 最多放行 MAX_RELOADS 次", () => {
    const s = memStorage();
    const t = 1_000_000;
    for (let i = 0; i < MAX_RELOADS; i++) {
      expect(consumeBudget(s, t)).toBe(true);
    }
    expect(consumeBudget(s, t)).toBe(false);
    expect(consumeBudget(s, t)).toBe(false);
  });

  it("预算跨「刷新」存活（模拟 reload 后重新读）", () => {
    const s = memStorage();
    const t = 1_000_000;
    expect(consumeBudget(s, t)).toBe(true);
    // 模拟 reload：新页面从同一个 storage 读状态
    expect(readBudget(s, t + 500).count).toBe(1);
    expect(consumeBudget(s, t + 500)).toBe(true);
    expect(consumeBudget(s, t + 600)).toBe(true);
    // 第 4 次：预算耗尽
    expect(consumeBudget(s, t + 700)).toBe(false);
  });

  it("窗口过期后重新给一份预算", () => {
    const s = memStorage();
    const t = 1_000_000;
    for (let i = 0; i < MAX_RELOADS; i++) consumeBudget(s, t);
    expect(consumeBudget(s, t + 600_000)).toBe(true);
  });

  it("状态损坏时按无预算处理", () => {
    const s = memStorage();
    s.setItem(RELOAD_BUDGET_KEY, "not-json{");
    expect(consumeBudget(s, Date.now())).toBe(true);
    s.setItem(RELOAD_BUDGET_KEY, JSON.stringify({ count: "x" }));
    expect(consumeBudget(s, Date.now())).toBe(true);
  });

  it("clearBudget 清空计数", () => {
    const s = memStorage();
    consumeBudget(s, 1_000_000);
    clearBudget(s);
    expect(readBudget(s, 1_000_000).count).toBe(0);
  });
});

describe("chunk error 识别", () => {
  it("命中 Vite / webpack / Safari 文案", () => {
    expect(
      CHUNK_ERROR_RE.test("Failed to fetch dynamically imported module: /assets/a.js"),
    ).toBe(true);
    expect(CHUNK_ERROR_RE.test("Loading chunk 5 failed")).toBe(true);
    expect(CHUNK_ERROR_RE.test("Importing a module script failed")).toBe(true);
    expect(isChunkError(new Error("Loading chunk 5 failed"))).toBe(true);
    expect(isChunkError("Importing a module script failed")).toBe(true);
  });

  it("不误伤其它错误", () => {
    expect(isChunkError(new TypeError("x is not a function"))).toBe(false);
    expect(isChunkError("Network request failed")).toBe(false);
  });
});

describe("cache-buster URL 处理", () => {
  it("用递增序号而不是时间戳（地址栏不会『狂跳』）", () => {
    expect(withCacheBuster("https://topdigg.com/", 1)).toBe(
      "https://topdigg.com/?_v=1",
    );
    expect(withCacheBuster("https://topdigg.com/?_v=1", 2)).toBe(
      "https://topdigg.com/?_v=2",
    );
  });

  it("保留其它 query 参数", () => {
    const u = withCacheBuster("https://topdigg.com/blog?page=2", 1);
    expect(u).toContain("page=2");
    expect(u).toContain("_v=1");
  });

  it("stripCacheBuster 只摘 _v", () => {
    expect(stripCacheBuster("https://topdigg.com/?_v=3")).toBe(
      "https://topdigg.com/",
    );
    expect(stripCacheBuster("https://topdigg.com/blog?page=2&_v=3")).toBe(
      "https://topdigg.com/blog?page=2",
    );
  });
});

// =====================================================================
// 编排层（生产同款）
// =====================================================================

describe("createChunkRecovery", () => {
  function setup(overrides: Partial<Parameters<typeof createChunkRecovery>[0]> = {}) {
    const storage = memStorage();
    const onReload = vi.fn();
    const onGiveUp = vi.fn();
    const onHealthy = vi.fn();
    let clock = 1_000_000;
    const recovery = createChunkRecovery({
      storage,
      now: () => clock,
      onReload,
      onGiveUp,
      onHealthy,
      ...overrides,
    });
    return { storage, onReload, onGiveUp, onHealthy, recovery, tick: (ms: number) => (clock += ms) };
  }

  it("preloadError 触发一次刷新并 preventDefault", () => {
    const { recovery, onReload } = setup();
    const evt = new Event("vite:preloadError", { cancelable: true });
    recovery.handlePreloadError(evt);
    expect(onReload).toHaveBeenCalledTimes(1);
    expect(evt.defaultPrevented).toBe(true);
  });

  it("持续失败：刷满预算后停下，不再刷新（防无限循环）", () => {
    const { recovery, onReload, onGiveUp } = setup();
    for (let i = 0; i < MAX_RELOADS; i++) {
      const evt = new Event("vite:preloadError", { cancelable: true });
      recovery.handlePreloadError(evt);
      expect(evt.defaultPrevented).toBe(true);
    }
    const last = new Event("vite:preloadError", { cancelable: true });
    recovery.handlePreloadError(last);
    expect(onReload).toHaveBeenCalledTimes(MAX_RELOADS);
    expect(onGiveUp).toHaveBeenCalledTimes(1);
    // 放弃时不再拦截，让原始错误暴露
    expect(last.defaultPrevented).toBe(false);
  });

  it("同一个错误事件不会重复扣预算（reload 次数 == 事件次数）", () => {
    const { recovery, onReload, storage } = setup();
    for (let i = 0; i < 2; i++) {
      recovery.handlePreloadError(new Event("vite:preloadError", { cancelable: true }));
    }
    expect(onReload).toHaveBeenCalledTimes(2);
    expect(readBudget(storage, 1_000_000).count).toBe(2);
  });

  it("unhandledrejection 里的 chunk 错误会刷新，普通错误不会", () => {
    const { recovery, onReload } = setup();
    recovery.handleRejection(new Error("Failed to fetch dynamically imported module"));
    expect(onReload).toHaveBeenCalledTimes(1);
    recovery.handleRejection(new TypeError("boom"));
    expect(onReload).toHaveBeenCalledTimes(1);
  });

  it("刷新后（新页面）预算仍在：跨 reload 不会退回无限循环", () => {
    const storage = memStorage();
    const onReload = vi.fn();
    const onGiveUp = vi.fn();
    let clock = 1_000_000;
    const make = () =>
      createChunkRecovery({ storage, now: () => clock, onReload, onGiveUp });

    // 第 1 个页面生命周期
    make().handlePreloadError(new Event("vite:preloadError", { cancelable: true }));
    // reload 落地：URL 带 _v=1，旧 bug 在这里清锁 → 无限循环
    // 新逻辑绝不能因为 URL 带 _v 而清预算
    expect(storage.getItem(RELOAD_BUDGET_KEY)).not.toBeNull();
    // 第 2、3 个页面生命周期
    make().handlePreloadError(new Event("vite:preloadError", { cancelable: true }));
    make().handlePreloadError(new Event("vite:preloadError", { cancelable: true }));
    // 第 4 次：预算耗尽 → 停下
    const evt = new Event("vite:preloadError", { cancelable: true });
    make().handlePreloadError(evt);
    expect(onReload).toHaveBeenCalledTimes(MAX_RELOADS);
    expect(onGiveUp).toHaveBeenCalledTimes(1);
    expect(evt.defaultPrevented).toBe(false);
  });

  it("页面健康且本次没有 chunk 错误 → 清预算并回调", () => {
    const { recovery, onHealthy, storage } = setup();
    recovery.markHealthy();
    expect(onHealthy).toHaveBeenCalledTimes(1);
    expect(readBudget(storage, 1_000_000).count).toBe(0);
  });

  it("本次加载出过错 → markHealthy 不清预算（否则坏页面会无限复活）", () => {
    const { recovery, onHealthy, storage } = setup();
    recovery.handlePreloadError(new Event("vite:preloadError", { cancelable: true }));
    recovery.markHealthy();
    expect(onHealthy).not.toHaveBeenCalled();
    expect(readBudget(storage, 1_000_000).count).toBe(1);
  });

  it("刷新序号是递增的 1..N（不是时间戳）", () => {
    const { recovery, onReload } = setup();
    for (let i = 0; i < MAX_RELOADS; i++) {
      recovery.handlePreloadError(new Event("vite:preloadError", { cancelable: true }));
    }
    const urls = onReload.mock.calls.map((c) => c[0] as string);
    expect(urls).toEqual([
      expect.stringContaining("_v=1"),
      expect.stringContaining("_v=2"),
      expect.stringContaining("_v=3"),
    ]);
  });
});
