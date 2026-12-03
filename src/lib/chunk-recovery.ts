/**
 * Chunk 加载失败恢复（可单测的纯逻辑 + 编排层）。
 *
 * 背景（2026-12-03 线上事故）：
 *   Vercel CDN 命中 24 小时前的旧 index.html（s-maxage=86400 + SWR=7d），
 *   旧 HTML 引用的是新部署里已被删除的 chunk → 404 → 浏览器触发
 *   `vite:preloadError` → 旧版兜底逻辑 reload 并往 URL 追加 `_v=<时间戳>`。
 *   旧版逻辑「URL 带 _v 就清掉重试锁」→ 每次刷新落地锁就失效 → 无限刷新，
 *   用户看到地址栏数字狂跳。
 *
 * 三条铁律（都有对应的回归测试）：
 *   1. 重试预算必须跨 reload 存活（存 sessionStorage，绝不在落地时清）。
 *   2. 只有「应用真的渲染出来了」才能清预算；页面加载失败不许清。
 *   3. 放弃之后不许再自动 reload —— 宁可给用户一个可点的提示。
 *
 * 另外：Vercel CDN 缓存 key 不含 query，`?_v=...` 打不破 CDN 缓存，
 * 所以 `_v` 只用于打浏览器自己的 HTTP 缓存；值用递增序号而不是时间戳，
 * 免得地址栏看起来像在「狂跳」。
 */

/** Vite / webpack / Safari 的 chunk 加载失败文案。 */
export const CHUNK_ERROR_RE =
  /Failed to fetch dynamically imported module|Loading chunk|Importing a module script failed/i;

/** sessionStorage key（换名避免和旧版 `"1"` 格式的状态互相污染）。 */
export const RELOAD_BUDGET_KEY = "__chunk_reload_budget__";

/** 单个窗口内最多自动刷新几次。 */
export const MAX_RELOADS = 3;

/** 重试预算窗口（毫秒）。窗口内累计刷新次数，超出即放弃。 */
export const RELOAD_WINDOW_MS = 5 * 60_000;

/** URL 上用于打浏览器缓存的 query 名。 */
export const CACHE_BUSTER_PARAM = "_v";

export interface ReloadBudget {
  count: number;
  first: number;
}

export interface BudgetStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** 读取预算状态；数据损坏 / 缺失时返回一个干净的预算。 */
export function readBudget(storage: BudgetStorage, now: number): ReloadBudget {
  try {
    const raw = storage.getItem(RELOAD_BUDGET_KEY);
    if (raw) {
      const s = JSON.parse(raw) as Partial<ReloadBudget>;
      if (typeof s?.count === "number" && typeof s?.first === "number") {
        return { count: s.count, first: s.first };
      }
    }
  } catch {
    /* 状态损坏 → 当作没有预算 */
  }
  return { count: 0, first: now };
}

/** 清空预算（只有确认页面健康时才可以调用）。 */
export function clearBudget(storage: BudgetStorage): void {
  try {
    storage.removeItem(RELOAD_BUDGET_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * 消耗一次刷新预算。
 * @returns true = 允许再刷新一次；false = 预算耗尽，应停止并提示用户。
 */
export function consumeBudget(
  storage: BudgetStorage,
  now: number,
  maxReloads: number = MAX_RELOADS,
  windowMs: number = RELOAD_WINDOW_MS,
): boolean {
  let state = readBudget(storage, now);
  if (now - state.first > windowMs) {
    // 窗口过期 → 重新给一份预算（说明是新的故障，不是同一次循环）
    state = { count: 0, first: now };
  }
  if (state.count >= maxReloads) return false;
  storage.setItem(
    RELOAD_BUDGET_KEY,
    JSON.stringify({ count: state.count + 1, first: state.first }),
  );
  return true;
}

/** 判断一个 rejection reason 是不是 chunk 加载失败。 */
export function isChunkError(reason: unknown): boolean {
  const msg = reason instanceof Error ? reason.message : String(reason);
  return CHUNK_ERROR_RE.test(msg);
}

/**
 * 带序号（而不是时间戳）的 cache-buster。
 * 第 n 次重试用 `_v=n`，地址栏最多从 1 跳到 3，不会出现「时间戳狂跳」。
 */
export function withCacheBuster(url: string, attempt: number): string {
  const u = new URL(url);
  u.searchParams.set(CACHE_BUSTER_PARAM, String(attempt));
  return u.toString();
}

/** 从 URL 上摘掉 cache-buster，让地址栏回到干净状态。 */
export function stripCacheBuster(url: string): string {
  const u = new URL(url);
  u.searchParams.delete(CACHE_BUSTER_PARAM);
  return u.toString();
}

export interface ChunkRecoveryOptions {
  storage: BudgetStorage;
  /** 当前时间（测试可注入）。 */
  now?: () => number;
  maxReloads?: number;
  windowMs?: number;
  /** 真正执行刷新。默认用 location.replace。 */
  onReload?: (url: string) => void;
  /** 预算耗尽时的兜底 UI。 */
  onGiveUp?: (attempts: number) => void;
  /** 页面确认健康时的回调（用于清理 URL 上的 cache-buster）。 */
  onHealthy?: () => void;
}

export interface ChunkRecovery {
  /** 处理 Vite 的 `vite:preloadError`。 */
  handlePreloadError(event: Event): void;
  /** 处理 unhandledrejection（非 chunk 错误一律忽略）。 */
  handleRejection(reason: unknown): void;
  /**
   * 应用真的渲染出来了。
   * 只有在「本次加载没有发生过 chunk 错误」时才清预算 —— 否则一个
   * 一直坏着的页面会靠「健康加载」把预算清回去，退化成无限刷新。
   */
  markHealthy(): void;
  /** 当前已用掉的刷新次数。 */
  attempts(): number;
}

export function createChunkRecovery(options: ChunkRecoveryOptions): ChunkRecovery {
  const {
    storage,
    now = () => Date.now(),
    maxReloads = MAX_RELOADS,
    windowMs = RELOAD_WINDOW_MS,
  } = options;

  // 本次页面生命周期内是否出现过 chunk 错误
  let sawChunkError = false;

  /**
   * 记一次账并返回本次刷新序号；预算耗尽返回 null。
   * 记账只发生在这里，调用方不要再动 count，避免重复扣账。
   */
  function claimAttempt(): number | null {
    const t = now();
    if (!consumeBudget(storage, t, maxReloads, windowMs)) return null;
    // consumeBudget 负责记账，这里读回本次的序号（窗口过期重置时从 1 重新开始）
    return readBudget(storage, t).count;
  }

  function giveUp(reason: string): void {
    try {
      console.error(
        `[chunk-error] giving up after ${maxReloads} reloads within ${windowMs / 1000}s: ${reason}`,
      );
    } catch {
      /* ignore */
    }
    options.onGiveUp?.(maxReloads);
  }

  function reload(reason: string): void {
    const attempt = claimAttempt();
    if (attempt === null) {
      giveUp(reason);
      return;
    }
    const url = withCacheBuster(window.location.href, attempt);
    try {
      console.warn(`[chunk-error] reload #${attempt}/${maxReloads}: ${reason}`);
    } catch {
      /* ignore */
    }
    if (options.onReload) {
      options.onReload(url);
    } else {
      window.location.replace(url);
    }
  }

  return {
    handlePreloadError(event: Event) {
      sawChunkError = true;
      // 先占一个名额：拿不到就说明预算耗尽 → 不刷新，让原始错误暴露。
      const attempt = claimAttempt();
      if (attempt === null) {
        giveUp("vite:preloadError");
        return;
      }
      event.preventDefault();
      const url = withCacheBuster(window.location.href, attempt);
      try {
        console.warn(`[chunk-error] reload #${attempt}/${maxReloads}: vite:preloadError`);
      } catch {
        /* ignore */
      }
      if (options.onReload) {
        options.onReload(url);
      } else {
        window.location.replace(url);
      }
    },
    handleRejection(reason: unknown) {
      if (!isChunkError(reason)) return;
      sawChunkError = true;
      reload(
        reason instanceof Error ? reason.message : "chunk load failed (unhandledrejection)",
      );
    },
    markHealthy() {
      if (sawChunkError) return; // 本次加载出过错 → 保留预算
      clearBudget(storage);
      options.onHealthy?.();
    },
    attempts() {
      return readBudget(storage, now()).count;
    },
  };
}
