#!/usr/bin/env node
/**
 * CLI：把生产 stack 的压缩行号反查成源码位置。
 *
 * 用法：
 *   # 按文件 + 行号
 *   node scripts/sourcemap-lookup.mjs --file assets/index-a1b2.js --line 120 --column 33
 *
 *   # 直接粘一段 stack（取第一个可反查的帧）
 *   node scripts/sourcemap-lookup.mjs --stack "$(cat error.log)"
 *
 *   # 指定某次构建（不指定则用最近一次）
 *   node scripts/sourcemap-lookup.mjs --build a1b2c3d-20270102T081400Z --file assets/index-a1b2.js --line 120
 *
 * 这是 P0-0 的验收工具：故意制造一个源码已知位置的错误，
 * 用它反查，必须得到**源文件路径 + 源行号**（不是压缩产物行号）。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PRIVATE_SOURCEMAP_DIR } from "./lib/build-id.mjs";
import { parseStackLocation, lookupPosition } from "./lib/sourcemap-lookup.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const privateRoot = path.join(root, PRIVATE_SOURCEMAP_DIR);

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (!a.startsWith("--")) continue;
    const key = a.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) {
      args[key] = true;
    } else {
      args[key] = next;
      i += 1;
    }
  }
  return args;
}

function latestBuildDir() {
  if (!fs.existsSync(privateRoot)) {
    throw new Error(`no private sourcemap directory at ${privateRoot} — run a build first.`);
  }
  const builds = fs
    .readdirSync(privateRoot, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
  if (builds.length === 0) {
    throw new Error(`no builds under ${privateRoot} — run a build first.`);
  }
  return path.join(privateRoot, builds[builds.length - 1]);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const buildDir = args.build
    ? path.join(privateRoot, String(args.build))
    : latestBuildDir();

  if (!fs.existsSync(buildDir)) {
    console.error(`build not found: ${buildDir}`);
    process.exit(1);
  }

  let file = args.file;
  let line = args.line ? Number(args.line) : null;
  let column = args.column ? Number(args.column) : 0;

  if (args.stack) {
    const loc = parseStackLocation(String(args.stack));
    if (!loc) {
      console.error("could not parse a location out of the given stack.");
      process.exit(1);
    }
    file = file ?? loc.file;
    line = line ?? loc.line;
    column = column || loc.column;
  }

  if (!file || !line) {
    console.error("usage: --file <assets/x.js> --line <n> [--column <n>]  |  --stack <text>");
    process.exit(1);
  }

  const mapPath = path.join(buildDir, `${String(file).replace(/^\/+/, "")}.map`);
  let position;
  try {
    position = lookupPosition({ mapPath, line, column });
  } catch (err) {
    console.error(err?.message ?? String(err));
    process.exit(1);
  }

  console.log(
    JSON.stringify(
      {
        build: path.basename(buildDir),
        chunk: file,
        generated: { file, line, column },
        original: position,
      },
      null,
      2,
    ),
  );

  if (!position.source) {
    console.error("\n⚠️  no original position found — the map may not cover that location.");
    process.exit(2);
  }
}

main();
