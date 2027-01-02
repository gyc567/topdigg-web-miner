/**
 * Build id — 本次构建的唯一标识。
 *
 * 它同时被三处使用，三处必须一致：
 *   1. 注入前端常量 `__BUILD_ID__`（错误上报的 release 字段）
 *   2. 命名私有 sourcemap 目录 `private-sourcemap/<buildId>/`
 *   3. 写入 `dist/build-meta.json`（构建后脚本读它，保证与本次构建绑定）
 *
 * 为什么不在「构建前」用中间文件传递：vite.config.ts 与构建后脚本是两个进程，
 * 用文件传就要回答「谁生成、谁刷新、什么时候失效」——那是竞态来源。
 * 改成由 vite 插件在 closeBundle 时把 build id 写进 dist/build-meta.json：
 * 单一事实源，且天然只属于本次构建。
 *
 * 本模块的纯函数部分（formatBuildId / parseBuildId）不碰 fs，便于单测。
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

/** dist 里 build meta 的文件名（同时是前端运行时可读的公开元数据） */
export const BUILD_META_FILE = "build-meta.json";

/** 私有 sourcemap 的根目录名（相对仓库根，必须进 .gitignore） */
export const PRIVATE_SOURCEMAP_DIR = "private-sourcemap";

/**
 * 纯函数：把 git sha + 时间戳格式化成 build id。
 *
 * 形如 `a1b2c3d-20270102T081400Z`。不含任何源码信息，可以公开。
 *
 * @param {{sha?: string|null, timestamp?: number|string|Date}} opts
 * @returns {string}
 */
export function formatBuildId({ sha, timestamp } = {}) {
  const short = String(sha || "nogit").trim().slice(0, 7) || "nogit";
  const d = timestamp === undefined ? new Date() : new Date(timestamp);
  if (Number.isNaN(d.getTime())) {
    throw new TypeError(`formatBuildId: invalid timestamp ${JSON.stringify(timestamp)}`);
  }
  // 2027-01-02T08:14:00.000Z -> 20270102T081400Z
  const iso = d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  return `${short}-${iso}`;
}

/**
 * 纯函数：拆解 build id。格式不符返回 null。
 * 用于校验 dist/build-meta.json 里拿到的 id 是否是我们生成的形状。
 *
 * @param {unknown} id
 * @returns {{sha: string, timestamp: string}|null}
 */
export function parseBuildId(id) {
  if (typeof id !== "string") return null;
  const m = /^([A-Za-z0-9]{1,7})-(\d{8}T\d{6}Z)$/.exec(id.trim());
  if (!m) return null;
  return { sha: m[1], timestamp: m[2] };
}

/**
 * 读当前 git 的短 sha。仓库不在 git 下、或 git 不可用时返回 null（不抛）。
 * @param {string} root
 * @returns {string|null}
 */
export function readGitSha(root) {
  try {
    const out = execFileSync("git", ["rev-parse", "--short=7", "HEAD"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    const sha = out.trim();
    return sha || null;
  } catch {
    return null;
  }
}

/**
 * 生成 build id 并写入 dist/build-meta.json（由 vite 插件在 closeBundle 调用）。
 *
 * buildId 可以外部传入（vite.config.ts 在加载时就已生成好并注入前端常量），
 * 这样「注入前端的 id」与「写进 build-meta.json 的 id」必然是同一个。
 *
 * @param {{root: string, distDir: string, buildId?: string, sha?: string|null, timestamp?: number}} opts
 * @returns {{buildId: string, meta: object}}
 */
export function writeBuildMeta({ root, distDir, buildId, sha, timestamp } = {}) {
  const id =
    buildId ?? formatBuildId({ sha: sha ?? readGitSha(root), timestamp });
  const meta = {
    version: 1,
    buildId: id,
    // 公开字段：只有构建标识与时间，不含源码路径 / 不含 git 分支
    generatedAt: new Date(timestamp ?? Date.now()).toISOString(),
  };
  fs.mkdirSync(distDir, { recursive: true });
  fs.writeFileSync(path.join(distDir, BUILD_META_FILE), JSON.stringify(meta, null, 2));
  return { buildId: id, meta };
}

/**
 * 从 dist/build-meta.json 读回 build id。
 * 读不到或形状不对都视为失败（调用方必须报错，不许静默降级）。
 *
 * @param {string} distDir
 * @returns {{buildId: string, meta: object}}
 */
export function readBuildMeta(distDir) {
  const file = path.join(distDir, BUILD_META_FILE);
  if (!fs.existsSync(file)) {
    throw new Error(
      `build-meta.json not found in ${distDir} — the vite build-meta plugin did not run, ` +
        `or dist was produced by a different pipeline.`,
    );
  }
  const meta = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!parseBuildId(meta?.buildId)) {
    throw new Error(`build-meta.json has an invalid buildId: ${JSON.stringify(meta?.buildId)}`);
  }
  return { buildId: meta.buildId, meta };
}
