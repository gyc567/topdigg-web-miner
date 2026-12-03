/**
 * Tests for chunk-load error recovery logic.
 *
 * Pure-logic tests for the retry-budget guard (`reloadOnce` counter) and
 * error-message regex. One integration test using a private EventTarget
 * (avoids window-global listener pollution across tests).
 *
 * Regression context: the old guard cleared its lock whenever the URL
 * contained `_v` — i.e. on every post-reload landing — so a persistent
 * chunk 404 caused an INFINITE reload loop (URL `_v` timestamp kept
 * changing). The counter must survive across reloads.
 */
import { describe, it, expect, beforeEach, vi } from "vitest";

// =====================================================================
// Pure functions (mirror of production logic in src/main.tsx)
// =====================================================================

const RELOAD_LOCK_KEY = "__chunk_reload__";
const MAX_RELOADS = 2;
const RELOAD_WINDOW_MS = 60_000;

function readReloadState(now: number): { count: number; first: number } {
  try {
    const raw = sessionStorage.getItem(RELOAD_LOCK_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (typeof s?.count === "number" && typeof s?.first === "number") return s;
    }
  } catch {
    /* ignore corrupt state */
  }
  return { count: 0, first: now };
}

function shouldReload(now = Date.now()): boolean {
  let state = readReloadState(now);
  if (now - state.first > RELOAD_WINDOW_MS) {
    state = { count: 0, first: now };
  }
  if (state.count >= MAX_RELOADS) return false;
  sessionStorage.setItem(
    RELOAD_LOCK_KEY,
    JSON.stringify({ count: state.count + 1, first: state.first }),
  );
  return true;
}

const CHUNK_ERR_RE = /Failed to fetch dynamically imported module|Loading chunk|Importing a module script failed/i;

// =====================================================================
// Unit: retry-budget guard
// =====================================================================

describe("chunk-load recovery: retry budget guard", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("first call returns true", () => {
    expect(shouldReload()).toBe(true);
  });

  it("allows up to MAX_RELOADS, then gives up (no infinite loop)", () => {
    expect(shouldReload()).toBe(true);
    expect(shouldReload()).toBe(true);
    expect(shouldReload()).toBe(false);
    expect(shouldReload()).toBe(false);
  });

  it("counter survives a simulated reload (lock NOT cleared by _v in URL)", () => {
    // simulate: reload #1 happened, page lands with ?_v=... in URL
    expect(shouldReload()).toBe(true);
    // old bug: `if (location.search.includes("_v")) removeItem(...)` cleared
    // the lock here. New logic must NOT clear it — budget keeps counting.
    expect(sessionStorage.getItem(RELOAD_LOCK_KEY)).not.toBeNull();
    expect(shouldReload()).toBe(true);
    expect(shouldReload()).toBe(false);
  });

  it("budget resets after the time window", () => {
    const t0 = 1_000_000;
    expect(shouldReload(t0)).toBe(true);
    expect(shouldReload(t0 + 1_000)).toBe(true);
    expect(shouldReload(t0 + 2_000)).toBe(false);
    // 61s later → window expired, fresh budget
    expect(shouldReload(t0 + 61_000)).toBe(true);
  });

  it("corrupt lock state is tolerated", () => {
    sessionStorage.setItem(RELOAD_LOCK_KEY, "not-json{");
    expect(shouldReload()).toBe(true);
    sessionStorage.setItem(RELOAD_LOCK_KEY, JSON.stringify({ count: "x" }));
    expect(shouldReload()).toBe(true);
  });
});

// =====================================================================
// Unit: error-message regex
// =====================================================================

describe("chunk-load recovery: error message regex", () => {
  it("matches Vite 'Failed to fetch dynamically imported module'", () => {
    expect(CHUNK_ERR_RE.test("Failed to fetch dynamically imported module: /assets/abc.js")).toBe(true);
  });

  it("matches 'Loading chunk N failed' (webpack chunked)", () => {
    expect(CHUNK_ERR_RE.test("Loading chunk 5 failed")).toBe(true);
  });

  it("matches 'Importing a module script failed' (Safari)", () => {
    expect(CHUNK_ERR_RE.test("Importing a module script failed")).toBe(true);
  });

  it("does NOT match unrelated errors", () => {
    expect(CHUNK_ERR_RE.test("Network request failed")).toBe(false);
    expect(CHUNK_ERR_RE.test("TypeError: undefined is not a function")).toBe(false);
    expect(CHUNK_ERR_RE.test("Random text")).toBe(false);
  });
});

// =====================================================================
// Integration: full handler runs through isolated EventTarget
// (so we don't pollute window listeners across tests)
// =====================================================================

describe("chunk-load recovery: full handler integration", () => {
  let replace: ReturnType<typeof vi.fn>;
  let target: EventTarget;

  beforeEach(() => {
    sessionStorage.clear();
    replace = vi.fn();
    target = new EventTarget();

    // Install the same handler production uses, but on the isolated target
    target.addEventListener("vite:preloadError", (event) => {
      // Mirrors production: only preventDefault when actually going to reload
      if (!shouldReload()) return;
      (event as Event).preventDefault();
      replace("_v=test");
    });
    target.addEventListener("unhandledrejection", (event) => {
      const e = event as unknown as { reason?: unknown };
      const msg = e.reason instanceof Error ? e.reason.message : String(e.reason);
      if (!CHUNK_ERR_RE.test(msg)) return;
      if (!shouldReload()) return;
      replace("_v=test");
    });
  });

  function makeRejectionEvent(reason: unknown): Event {
    const evt = new Event("unhandledrejection");
    Object.defineProperty(evt, "reason", { value: reason, enumerable: true });
    return evt;
  }

  it("vite:preloadError triggers replace once", () => {
    const evt = new Event("vite:preloadError", { cancelable: true });
    target.dispatchEvent(evt);
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith("_v=test");
    expect(evt.defaultPrevented).toBe(true);
  });

  it("persistent failure: reloads stop after budget, errors surface again", () => {
    const fire = () => {
      const evt = new Event("vite:preloadError", { cancelable: true });
      target.dispatchEvent(evt);
      return evt;
    };
    fire();
    fire();
    const third = fire();
    const fourth = fire();
    expect(replace).toHaveBeenCalledTimes(MAX_RELOADS);
    expect(third.defaultPrevented).toBe(false);
    expect(fourth.defaultPrevented).toBe(false);
  });

  it("unhandledrejection with chunk error triggers reload", () => {
    target.dispatchEvent(
      makeRejectionEvent(
        new Error("Failed to fetch dynamically imported module: /assets/MoneyLabIndex-abc.js"),
      ),
    );
    expect(replace).toHaveBeenCalledTimes(1);
  });

  it("unhandledrejection with non-chunk error does NOT reload", () => {
    target.dispatchEvent(makeRejectionEvent(new Error("Network failure")));
    expect(replace).toHaveBeenCalledTimes(0);
  });

  it("unhandledrejection with string reason (non-Error) handled", () => {
    target.dispatchEvent(makeRejectionEvent("Loading chunk 5 failed"));
    expect(replace).toHaveBeenCalledTimes(1);
  });
});
