/**
 * Sourcemap 索引 + dist 泄漏审计。
 *
 * 公开索引（会随 dist 部署到 CDN）：
 *   只含 chunk 文件名与 map 的相对路径。没有源码、没有源文件路径、没有 mappings。
 *
 * 私有索引（留在 private-sourcemap/，不部署）：
 *   额外含源文件路径列表，供 Agent 反查时快速定位候选源文件。
 *
 * 审计是本方案的安全闸门：私有 sourcemap 流水线一旦配错，
 * .map 文件可能随 dist 一起被部署到公开 CDN —— 那等于公开源码。
 * 所以审计失败必须让构建失败，不能只打印警告。
 */

/**
 * 纯函数：构建公开索引。
 *
 * @param {{buildId: string, generatedAt: string, entries: Array<{chunk: string, map: string}>}} opts
 */
export function buildPublicIndex({ buildId, generatedAt, entries }) {
  return {
    version: 1,
    kind: "public",
    buildId,
    generatedAt,
    chunks: entries
      .map((e) => ({ chunk: e.chunk, map: e.map }))
      .sort((a, b) => a.chunk.localeCompare(b.chunk)),
  };
}

/**
 * 纯函数：构建私有索引（含源文件路径，供 Agent 反查）。
 *
 * @param {{buildId: string, generatedAt: string, entries: Array<{chunk: string, map: string, sources: string[]}>}} opts
 */
export function buildPrivateIndex({ buildId, generatedAt, entries }) {
  return {
    version: 1,
    kind: "private",
    buildId,
    generatedAt,
    chunks: entries
      .map((e) => ({
        chunk: e.chunk,
        map: e.map,
        sources: [...(e.sources ?? [])].sort(),
      }))
      .sort((a, b) => a.chunk.localeCompare(b.chunk)),
  };
}

/**
 * 纯函数：审计一个 JS 文件的内容，找出 sourcemap 泄漏。
 *
 * 检查两件事：
 *   1. 文件里有 `//# sourceMappingURL=` 注释 —— 说明 sourcemap 不是 'hidden'，
 *      浏览器会去请求那个 .map（即使文件已被抽走，也泄露构建结构且产生 404）
 *   2. 文件里有内联的 base64 sourcemap（`//# sourceMappingURL=data:...`）
 *
 * @param {string} content
 * @returns {string[]} 问题描述，空数组 = 通过
 */
export function auditJsContent(content) {
  const problems = [];
  if (typeof content !== "string" || content.length === 0) return problems;
  if (content.includes("sourceMappingURL=data:")) {
    problems.push("内联 base64 sourcemap（sourceMappingURL=data:...）会随产物公开");
  }
  if (content.includes("//# sourceMappingURL=") && !content.includes("sourceMappingURL=data:")) {
    problems.push("产物含 //# sourceMappingURL= 注释，浏览器会去加载 .map");
  }
  if (content.includes("//@ sourceMappingURL=")) {
    problems.push("产物含 //@ sourceMappingURL= 注释");
  }
  return problems;
}

/**
 * 纯函数：把「审计发现的 JS 文件问题」与「残留 .map 文件」合并成一份报告。
 *
 * @param {{leftoverMaps: string[], jsProblems: Array<{file: string, problems: string[]}>}} opts
 */
export function formatAuditReport({ leftoverMaps, jsProblems }) {
  const lines = [];
  if (leftoverMaps.length > 0) {
    lines.push(`残留 sourcemap 文件 ${leftoverMaps.length} 个（会被部署到公开 CDN）：`);
    for (const f of leftoverMaps) lines.push(`  - ${f}`);
  }
  for (const { file, problems } of jsProblems) {
    lines.push(`产物 ${file}：`);
    for (const p of problems) lines.push(`  - ${p}`);
  }
  return lines.join("\n");
}

/**
 * 判定审计是否通过。空报告 = 通过。
 * @param {{leftoverMaps: string[], jsProblems: Array<{file: string, problems: string[]}>}} report
 */
export function auditPassed(report) {
  return report.leftoverMaps.length === 0 && report.jsProblems.length === 0;
}
