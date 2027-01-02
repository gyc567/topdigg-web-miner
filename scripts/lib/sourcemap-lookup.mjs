/**
 * Sourcemap 反查：把生产环境 stack 里的「压缩产物行号」还原成源码位置。
 *
 * 这是 P0-0 的验收工具，也是 Agent 修复闭环的最后一环：
 *   生产 stack: at fetchCredits (https://x.com/assets/index-a1b2.js:120:33)
 *   反查结果:   { source: "../../src/lib/credits.ts", line: 42, column: 8 }
 *
 * 没有这一步，Agent 拿到压缩行号根本定位不到源码，第 7 条的闭环是假的。
 */
import fs from "node:fs";
import path from "node:path";
import { SourceMapConsumer } from "source-map-js";

/**
 * 纯函数：从一段 stack 文本里解析出第一个可反查的位置。
 *
 * 兼容三种写法：
 *   at fn (https://host/assets/index-a1b2.js:120:33)
 *   at fn (assets/index-a1b2.js:120:33)
 *   at https://host/assets/index-a1b2.js:120:33
 *
 * @param {unknown} stack
 * @returns {{file: string, line: number, column: number}|null}
 */
export function parseStackLocation(stack) {
  if (typeof stack !== "string" || !stack) return null;
  // 取第一行有位置的（最内层帧 = 最可能的出错点）
  for (const line of stack.split("\n")) {
    const m = /(?:https?:\/\/[^\s)]*\/)?((?:assets|static)\/[^\s)]*?\.js):(\d+):(\d+)/.exec(line);
    if (m) {
      return {
        file: m[1],
        line: Number(m[2]),
        column: Number(m[3]),
      };
    }
  }
  return null;
}

/**
 * 从 sourcemap 反查源码位置。
 *
 * @param {{map: object, line: number, column: number}} opts
 *   column 是 0-based（sourcemap 规范）；stack 里的 1-based 列号请先减 1
 * @returns {{source: string|null, line: number|null, column: number|null, name: string|null}}
 */
export function originalPositionFor({ map, line, column }) {
  const consumer = new SourceMapConsumer(map);
  try {
    const pos = consumer.originalPositionFor({ line, column });
    return {
      source: pos.source ?? null,
      line: pos.line ?? null,
      column: pos.column ?? null,
      name: pos.name ?? null,
    };
  } finally {
    if (typeof consumer.destroy === "function") consumer.destroy();
  }
}

/**
 * 文件版反查：读 map 文件 → 反查位置。
 *
 * ⚠️ 行/列基准（2027-01-02 实测 source-map-js@1.3.0 得出）：
 *   - **line 是 1-based**，与浏览器 stack 一致 → 直接传，不动。
 *     证据：`originalPositionFor({ line: 0 })` 会抛
 *     "Line must be greater than or equal to 1, got 0"。
 *   - **column 是 0-based**，而浏览器 stack 的列号是 1-based → 要减 1。
 *     证据：同一 mapping，column 差 1 会落到相邻 mapping。
 *   两个基准搞混的后果是「系统性偏移一列」或「查不到而静默 fallback」。
 *
 * @param {{mapPath: string, line: number, column: number, sourceRoot?: string}} opts
 */
export function lookupPosition({ mapPath, line, column }) {
  if (!fs.existsSync(mapPath)) {
    throw new Error(`sourcemap not found: ${mapPath}`);
  }
  const map = JSON.parse(fs.readFileSync(mapPath, "utf8"));
  const pos = originalPositionFor({
    map,
    line,
    column: Math.max(0, column - 1),
  });
  if (pos.source && !path.isAbsolute(pos.source)) {
    pos.source = path.normalize(path.join(map.sourceRoot ?? "", pos.source));
  }
  return pos;
}

/**
 * 把 stack 直接反查到源码位置。
 *
 * @param {{stack: string, privateDir: string}} opts
 */
export function lookupFromStack({ stack, privateDir }) {
  const location = parseStackLocation(stack);
  if (!location) return { location: null, position: null };
  const mapPath = path.join(privateDir, location.file + ".map");
  const position = lookupPosition({
    mapPath,
    line: location.line,
    column: location.column,
  });
  return { location, position };
}
