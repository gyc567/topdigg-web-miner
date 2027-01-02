/**
 * sourcemap 索引 + 泄漏审计 单元测试
 *
 * 重点在**反例**：审计器必须真的能拦住 sourceMappingURL 泄漏。
 * 只测正例 = 没测（正例能过 ≠ 校验器能拦）。
 */
import {
  buildPublicIndex,
  buildPrivateIndex,
  auditJsContent,
  formatAuditReport,
  auditPassed,
} from "./sourcemap-index.mjs";

const ENTRIES = [
  { chunk: "assets/index-a1b2.js", map: "assets/index-a1b2.js.map", sources: ["../../src/main.tsx"] },
  { chunk: "assets/vendor-react-c3d4.js", map: "assets/vendor-react-c3d4.js.map", sources: ["../../node_modules/react/index.js"] },
];

describe("buildPublicIndex", () => {
  it("公开索引只含 chunk 与 map 路径，不含 sources", () => {
    const index = buildPublicIndex({
      buildId: "abc1234-20270102T081400Z",
      generatedAt: "2027-01-02T08:14:00.000Z",
      entries: ENTRIES,
    });
    const serialized = JSON.stringify(index);
    expect(serialized).not.toContain("src/main.tsx");
    expect(serialized).not.toContain("node_modules");
    expect(index.chunks).toHaveLength(2);
    expect(index.chunks[0]).toEqual({
      chunk: "assets/index-a1b2.js",
      map: "assets/index-a1b2.js.map",
    });
  });

  it("chunks 按 chunk 名排序（保证输出稳定）", () => {
    const index = buildPublicIndex({
      buildId: "b",
      generatedAt: "g",
      entries: ENTRIES,
    });
    expect(index.chunks.map((c) => c.chunk)).toEqual([
      "assets/index-a1b2.js",
      "assets/vendor-react-c3d4.js",
    ]);
  });
});

describe("buildPrivateIndex", () => {
  it("私有索引含源文件列表", () => {
    const index = buildPrivateIndex({
      buildId: "abc1234-20270102T081400Z",
      generatedAt: "2027-01-02T08:14:00.000Z",
      entries: ENTRIES,
    });
    expect(index.kind).toBe("private");
    expect(index.chunks[0].sources).toEqual(["../../src/main.tsx"]);
  });
});

describe("auditJsContent — 正例", () => {
  it("干净的压缩产物无问题", () => {
    const clean = 'var e=function(){return"a1b2"}();export{e};\n';
    expect(auditJsContent(clean)).toEqual([]);
  });

  it("内容里出现 sourceMappingURL 这几个字但不是注释形式，不误报", () => {
    const tricky = 'console.log("sourceMappingURL is not here");';
    expect(auditJsContent(tricky)).toEqual([]);
  });

  it("空内容不报错", () => {
    expect(auditJsContent("")).toEqual([]);
    expect(auditJsContent(null)).toEqual([]);
  });
});

describe("auditJsContent — 反例（必须拦住）", () => {
  it("拦住 //# sourceMappingURL= 注释", () => {
    const leaked = 'var e=1;\n//# sourceMappingURL=index-a1b2.js.map\n';
    const problems = auditJsContent(leaked);
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.join()).toMatch(/sourceMappingURL/);
  });

  it("拦住内联 base64 sourcemap", () => {
    const inline =
      'var e=1;\n//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozfQ==\n';
    const problems = auditJsContent(inline);
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.join()).toMatch(/base64/);
  });

  it("拦住 //@ sourceMappingURL= 旧式注释", () => {
    const old = 'var e=1;\n//@ sourceMappingURL=index-a1b2.js.map\n';
    expect(auditJsContent(old).length).toBeGreaterThan(0);
  });
});

describe("auditPassed / formatAuditReport", () => {
  it("有残留 map → 不通过", () => {
    const report = { leftoverMaps: ["assets/index-a1b2.js.map"], jsProblems: [] };
    expect(auditPassed(report)).toBe(false);
  });

  it("有 sourceMappingURL 注释 → 不通过", () => {
    const report = {
      leftoverMaps: [],
      jsProblems: [{ file: "assets/index.js", problems: ["产物含 //# sourceMappingURL= 注释"] }],
    };
    expect(auditPassed(report)).toBe(false);
  });

  it("干净 → 通过", () => {
    expect(auditPassed({ leftoverMaps: [], jsProblems: [] })).toBe(true);
  });

  it("报告文本里要能看出是哪个文件出的问题", () => {
    const report = formatAuditReport({
      leftoverMaps: ["assets/index-a1b2.js.map"],
      jsProblems: [{ file: "assets/vendor.js", problems: ["内联 base64 sourcemap"] }],
    });
    expect(report).toContain("assets/index-a1b2.js.map");
    expect(report).toContain("assets/vendor.js");
  });
});
