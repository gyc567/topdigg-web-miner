/**
 * build-id 单元测试
 *
 * 覆盖：
 * - formatBuildId / parseBuildId 的格式契约与往返
 * - writeBuildMeta → readBuildMeta 往返（同一个 id 必须能被读回）
 * - 读不到 / 形状不对时必须抛错（不静默降级 —— 静默会让 map 与产物对不上号）
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  formatBuildId,
  parseBuildId,
  readGitSha,
  writeBuildMeta,
  readBuildMeta,
  BUILD_META_FILE,
} from "./build-id.mjs";

let root;

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), "build-id-test-"));
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

describe("formatBuildId", () => {
  it("生成 <sha7>-<timestamp> 形状的 id", () => {
    const id = formatBuildId({
      sha: "a1b2c3d4e5f6",
      timestamp: Date.UTC(2027, 0, 2, 8, 14, 0),
    });
    expect(id).toBe("a1b2c3d-20270102T081400Z");
  });

  it("没有 git 时用 nogit 占位", () => {
    const id = formatBuildId({ sha: null, timestamp: Date.UTC(2027, 0, 2) });
    expect(id.startsWith("nogit-")).toBe(true);
    expect(parseBuildId(id)).not.toBeNull();
  });

  it("sha 只取前 7 位", () => {
    const id = formatBuildId({
      sha: "0123456789abcdef",
      timestamp: Date.UTC(2027, 0, 2),
    });
    expect(id.startsWith("0123456-")).toBe(true);
  });

  it("非法时间戳直接抛错，不返回 NaN 形状的 id", () => {
    expect(() => formatBuildId({ sha: "abc", timestamp: "not-a-date" })).toThrow(TypeError);
  });
});

describe("parseBuildId", () => {
  it("往返一致", () => {
    const id = formatBuildId({
      sha: "abcdef1234",
      timestamp: Date.UTC(2027, 5, 3, 1, 2, 3),
    });
    expect(parseBuildId(id)).toEqual({
      sha: "abcdef1",
      timestamp: "20270603T010203Z",
    });
  });

  it.each([
    ["", "空串"],
    ["no-timestamp", "缺时间戳"],
    ["abc-20270102T081400Z-extra", "多余后缀"],
    ["abcdefghij-20270102T081400Z", "sha 超过 7 位"],
    [null, "null"],
    [12345, "数字"],
    [undefined, "undefined"],
  ])("非法输入 %s 返回 null（%s）", (input) => {
    expect(parseBuildId(input)).toBeNull();
  });
});

describe("writeBuildMeta / readBuildMeta", () => {
  it("写入后能读回同一个 build id", () => {
    const distDir = path.join(root, "dist");
    const buildId = formatBuildId({ sha: "deadbee", timestamp: Date.UTC(2027, 0, 2) });
    writeBuildMeta({ root, distDir, buildId });

    const read = readBuildMeta(distDir);
    expect(read.buildId).toBe(buildId);
    expect(read.meta.generatedAt).toBeTruthy();
  });

  it("不传 buildId 时自己生成一个合法 id", () => {
    const distDir = path.join(root, "dist");
    const { buildId } = writeBuildMeta({
      root,
      distDir,
      sha: "cafe123",
      timestamp: Date.UTC(2027, 0, 2),
    });
    expect(parseBuildId(buildId)).not.toBeNull();
    expect(readBuildMeta(distDir).buildId).toBe(buildId);
  });

  it("dist 不存在时读失败并抛错（不返回 undefined）", () => {
    expect(() => readBuildMeta(path.join(root, "nope"))).toThrow(
      /build-meta\.json not found/,
    );
  });

  it("buildId 形状非法时读失败并抛错", () => {
    const distDir = path.join(root, "dist");
    fs.mkdirSync(distDir, { recursive: true });
    fs.writeFileSync(
      path.join(distDir, BUILD_META_FILE),
      JSON.stringify({ version: 1, buildId: "garbage" }),
    );
    expect(() => readBuildMeta(distDir)).toThrow(/invalid buildId/);
  });
});

describe("readGitSha", () => {
  it("不在 git 仓库里返回 null 而不是抛错", () => {
    expect(readGitSha(root)).toBeNull();
  });
});
