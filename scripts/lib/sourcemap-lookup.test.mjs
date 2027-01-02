/**
 * sourcemap 反查 单元测试
 *
 * 用 SourceMapGenerator 造一份**真实可反查**的 map，
 * 验证「压缩行号 → 源码行号」这条链路真的通。
 * 这条链路不通，P0-0 的验收（Agent 能定位到源码）就是假的。
 *
 * ⚠️ fixture 刻意做成**多行**：单行 map 靠 source-map-js 的 fallback 就能"通过"，
 * 抓不住行号基准偏差（浏览器 stack 是 1-based，source-map-js 是 0-based）。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { SourceMapGenerator } from "source-map-js";
import {
  parseStackLocation,
  originalPositionFor,
  lookupPosition,
  lookupFromStack,
} from "./sourcemap-lookup.mjs";

const SOURCE = "../../src/lib/credits.ts";

/**
 * 两行映射，让「行号差一行」能看出结果不同：
 *   生成第 1 行 → 源码第 10 行
 *   生成第 2 行 → 源码第 20 行
 * SourceMapGenerator.addMapping 的 generated.line 是 1-based（source-map 规范）。
 */
function makeMap() {
  const gen = new SourceMapGenerator({ file: "index-a1b2.js" });
  gen.addMapping({
    generated: { line: 1, column: 0 },
    original: { line: 10, column: 8 },
    source: SOURCE,
    name: "fetchCredits",
  });
  gen.addMapping({
    generated: { line: 2, column: 0 },
    original: { line: 20, column: 4 },
    source: SOURCE,
  });
  gen.setSourceContent(
    SOURCE,
    "export function fetchCredits() {}\nthrow new Error('boom');\n",
  );
  return JSON.parse(gen.toString());
}

describe("parseStackLocation", () => {
  it("解析带完整 URL 的帧", () => {
    const stack =
      "TypeError: x is not a function\n" +
      "    at fetchCredits (https://www.topdigg.com/assets/index-a1b2.js:120:33)";
    expect(parseStackLocation(stack)).toEqual({
      file: "assets/index-a1b2.js",
      line: 120,
      column: 33,
    });
  });

  it("解析相对路径的帧", () => {
    const stack = "Error\n    at fn (assets/vendor-react-c3d4.js:9:1)";
    expect(parseStackLocation(stack)).toEqual({
      file: "assets/vendor-react-c3d4.js",
      line: 9,
      column: 1,
    });
  });

  it("解析没有函数名的帧", () => {
    const stack = "Error\n    at https://topdigg.com/assets/index-a1b2.js:5:7";
    expect(parseStackLocation(stack)).toEqual({
      file: "assets/index-a1b2.js",
      line: 5,
      column: 7,
    });
  });

  it("取最内层（第一个）帧", () => {
    const stack =
      "Error\n" +
      "    at inner (assets/index-a1b2.js:120:33)\n" +
      "    at outer (assets/index-a1b2.js:10:1)";
    expect(parseStackLocation(stack).line).toBe(120);
  });

  it("没有位置的 stack 返回 null", () => {
    expect(parseStackLocation("TypeError: boom")).toBeNull();
    expect(parseStackLocation("")).toBeNull();
    expect(parseStackLocation(null)).toBeNull();
  });

  it("非 assets/ 路径不误匹配", () => {
    expect(parseStackLocation("at fn (https://x.com/other/a.js:1:1)")).toBeNull();
  });
});

describe("originalPositionFor — source-map-js 的行号基准（实测锁定）", () => {
  it("传 1-based 行号命中对应映射", () => {
    const map = makeMap();
    expect(originalPositionFor({ map, line: 1, column: 0 }).line).toBe(10);
    expect(originalPositionFor({ map, line: 2, column: 0 }).line).toBe(20);
  });

  it("传 0 会抛错 —— 证明行号是 1-based，不是 0-based", () => {
    // 这条断言把实测结论锁成契约：曾因误以为「行号要减 1」而让反查整体偏一行。
    const map = makeMap();
    expect(() => originalPositionFor({ map, line: 0, column: 0 })).toThrow(
      /Line must be greater than or equal to 1/,
    );
  });
});

describe("lookupPosition — 浏览器 stack 的 1-based 基准", () => {
  let root;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), "sourcemap-lookup-test-"));
    fs.mkdirSync(path.join(root, "assets"), { recursive: true });
    fs.writeFileSync(
      path.join(root, "assets", "index-a1b2.js.map"),
      JSON.stringify(makeMap()),
    );
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  it("stack 第 1 行 → 源码第 10 行", () => {
    const pos = lookupPosition({
      mapPath: path.join(root, "assets", "index-a1b2.js.map"),
      line: 1,
      column: 1,
    });
    expect(pos.source).toBe(SOURCE);
    expect(pos.line).toBe(10);
  });

  it("stack 第 2 行 → 源码第 20 行（行号基准正确，不会偏一行）", () => {
    const pos = lookupPosition({
      mapPath: path.join(root, "assets", "index-a1b2.js.map"),
      line: 2,
      column: 1,
    });
    expect(pos.source).toBe(SOURCE);
    expect(pos.line).toBe(20);
  });

  it("差一行必须给出不同结果（防止 fallback 巧合通过）", () => {
    const mapPath = path.join(root, "assets", "index-a1b2.js.map");
    const first = lookupPosition({ mapPath, line: 1, column: 1 });
    const second = lookupPosition({ mapPath, line: 2, column: 1 });
    expect(first.line).not.toBe(second.line);
  });

  it("map 文件不存在时抛错（不静默返回空）", () => {
    expect(() =>
      lookupPosition({
        mapPath: path.join(root, "assets", "missing.js.map"),
        line: 1,
        column: 1,
      }),
    ).toThrow(/sourcemap not found/);
  });

  it("端到端：stack → 源码位置", () => {
    const stack =
      "TypeError: x is not a function\n" +
      "    at fetchCredits (https://www.topdigg.com/assets/index-a1b2.js:2:1)";
    const { location, position } = lookupFromStack({ stack, privateDir: root });
    expect(location.file).toBe("assets/index-a1b2.js");
    expect(position.source).toBe(SOURCE);
    expect(position.line).toBe(20);
  });

  it("stack 无位置时返回 null 而不是抛错", () => {
    const out = lookupFromStack({ stack: "TypeError: boom", privateDir: root });
    expect(out.location).toBeNull();
    expect(out.position).toBeNull();
  });
});
