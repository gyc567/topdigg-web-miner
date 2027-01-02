#!/usr/bin/env node
/**
 * 把 vite 产出的 sourcemap 从 dist 抽到私有目录，并生成索引 + 泄漏审计。
 *
 * 为什么需要这一步：
 *   vite.config.ts 里 `build.sourcemap: false` 是为了不让 .map 拖慢构建与产物体积；
 *   但没有 map，Agent 拿到生产 stack 也定位不到源码（压缩行号），
 *   「错误上报给 Agent 修」这条闭环就断在最后一步。
 *
 * 做法：
 *   构建时用 `sourcemap: 'hidden'` —— 生成 .map，但产物里**不写** sourceMappingURL
 *   注释（浏览器不会去加载）；构建后本脚本把 .map 从 dist 移走 → dist 里没有 map，
 *   部署到 CDN 的就只有 JS 本体。
 *
 * 产物：
 *   private-sourcemap/<buildId>/assets/...      私有 map（不部署，需同步到私有存储）
 *   private-sourcemap/<buildId>/index.json    私有索引（含源文件列表）
 *   dist/sourcemap-index.json                  公开索引（仅 chunk 名与 map 相对路径）
 *   dist/build-meta.json                      build id（由 vite 插件写入）
 *
 * 失败即失败：审计不通过一律 exit 1，让构建红掉。地图漏到公开 CDN = 源码公开，
 * 这不是「警告一下」能接受的事故。
 *
 * 可选：设置 SOURCEMAP_UPLOAD_CMD 后，构建完执行该命令同步私有 map 到私有存储。
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readBuildMeta, PRIVATE_SOURCEMAP_DIR } from "./lib/build-id.mjs";
import {
  buildPublicIndex,
  buildPrivateIndex,
  auditJsContent,
  formatAuditReport,
  auditPassed,
} from "./lib/sourcemap-index.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const distDir = path.join(root, "dist");

/** 递归列出目录下所有匹配的文件（返回相对 base 的 POSIX 路径）。 */
function listFiles(dir, predicate, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFiles(full, predicate, base));
    } else if (predicate(full)) {
      out.push(path.relative(base, full).split(path.sep).join("/"));
    }
  }
  return out;
}

function fail(message, detail) {
  console.error(`\n❌ [private-sourcemap] ${message}`);
  if (detail) console.error(detail);
  process.exit(1);
}

function main() {
  if (!fs.existsSync(distDir)) {
    fail("dist/ not found — run `vite build` first.");
  }

  // ---- 1. build id（与前端注入的常量同源，保证错误上报的 release 能对上） ----
  let buildId;
  let meta;
  try {
    ({ buildId, meta } = readBuildMeta(distDir));
  } catch (err) {
    fail("cannot read build meta.", err?.message);
  }
  console.log(`[private-sourcemap] build id: ${buildId}`);

  // ---- 2. 收集 dist 里的 map 与 js ----
  const mapFiles = listFiles(distDir, (f) => f.endsWith(".map"));
  const jsFiles = listFiles(distDir, (f) => f.endsWith(".js"));
  const assetJsFiles = jsFiles.filter((f) => f.startsWith("assets/"));

  if (mapFiles.length === 0) {
    fail(
      "no .map files found in dist — vite.config.ts must set `build.sourcemap: 'hidden'` " +
        "(NOT false) for this pipeline to work. Silently continuing would ship a build " +
        "whose errors cannot be traced back to source.",
    );
  }

  // 每个 vite 产物 JS 都应有 map；缺一个就说明 sourcemap 没覆盖到
  const missingMaps = assetJsFiles.filter((js) => !mapFiles.includes(`${js}.map`));
  if (missingMaps.length > 0) {
    fail(
      `${missingMaps.length} asset JS file(s) have no sourcemap:`,
      missingMaps.map((f) => `  - ${f}`).join("\n"),
    );
  }

  // ---- 3. 移动 map 到私有目录 ----
  const privateRoot = path.join(root, PRIVATE_SOURCEMAP_DIR);
  const privateBuildDir = path.join(privateRoot, buildId);
  fs.mkdirSync(privateBuildDir, { recursive: true });

  const entries = [];
  for (const rel of mapFiles) {
    const from = path.join(distDir, rel);
    const to = path.join(privateBuildDir, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
    fs.rmSync(from);

    const map = JSON.parse(fs.readFileSync(to, "utf8"));
    entries.push({
      chunk: rel.replace(/\.map$/, ""),
      map: rel,
      sources: Array.isArray(map.sources) ? map.sources : [],
    });
  }
  console.log(
    `[private-sourcemap] moved ${entries.length} map file(s) → ${PRIVATE_SOURCEMAP_DIR}/${buildId}/`,
  );

  // ---- 4. 私有索引（含源文件列表） ----
  const privateIndex = buildPrivateIndex({
    buildId,
    generatedAt: meta.generatedAt,
    entries,
  });
  fs.writeFileSync(
    path.join(privateBuildDir, "index.json"),
    JSON.stringify(privateIndex, null, 2),
  );

  // ---- 5. 公开索引（不含源码与源文件路径） ----
  const publicIndex = buildPublicIndex({
    buildId,
    generatedAt: meta.generatedAt,
    entries,
  });
  fs.writeFileSync(
    path.join(distDir, "sourcemap-index.json"),
    JSON.stringify(publicIndex, null, 2),
  );

  // ---- 6. 泄漏审计（硬闸门） ----
  const leftoverMaps = listFiles(distDir, (f) => f.endsWith(".map"));
  const jsProblems = [];
  for (const rel of jsFiles) {
    const content = fs.readFileSync(path.join(distDir, rel), "utf8");
    const problems = auditJsContent(content);
    if (problems.length > 0) jsProblems.push({ file: rel, problems });
  }
  const report = { leftoverMaps, jsProblems };
  if (!auditPassed(report)) {
    fail(
      "sourcemap leak audit FAILED — the public deployment would expose source maps.",
      formatAuditReport(report),
    );
  }
  console.log(
    "[private-sourcemap] audit passed: dist has no .map and no sourceMappingURL comment.",
  );

  // ---- 7. 可选：同步到私有存储 ----
  const uploadCmd = process.env.SOURCEMAP_UPLOAD_CMD;
  if (uploadCmd) {
    try {
      execFileSync("sh", ["-c", uploadCmd], {
        stdio: "inherit",
        env: {
          ...process.env,
          SOURCEMAP_DIR: privateBuildDir,
          SOURCEMAP_BUILD_ID: buildId,
        },
      });
      console.log("[private-sourcemap] upload hook finished.");
    } catch (err) {
      fail(
        "SOURCEMAP_UPLOAD_CMD failed — the private maps are local only.",
        err?.message,
      );
    }
  } else {
    console.log(
      "[private-sourcemap] SOURCEMAP_UPLOAD_CMD not set — maps stay local. " +
        "Set it in CI to sync them to private storage.",
    );
  }

  console.log(
    `[private-sourcemap] done. ${entries.length} map(s) private, ` +
      `public index at dist/sourcemap-index.json`,
  );
}

main();
