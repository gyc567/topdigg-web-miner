/**
 * Vercel compiles API TypeScript to Node ESM. Relative imports must name the
 * emitted file, so `./catalog` fails at runtime even when Vitest can resolve it.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const projectRoot = path.resolve(__dirname, "../../../..");
const importPattern = /(?:from|import)\s*\(?\s*["'](\.[^"']+)["']/g;
const allowedExtension = /\.(?:js|json|mjs|cjs)$/;

function apiEntries(): string[] {
  const entries: string[] = [];
  const walk = (dir: string) => {
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) {
        walk(full);
        continue;
      }
      if (/\.(?:ts|js)$/.test(name) && !name.includes(".test.")) entries.push(full);
    }
  };
  walk(path.join(projectRoot, "api"));
  return entries;
}

function resolveRelative(fromFile: string, specifier: string): string | null {
  const base = path.resolve(path.dirname(fromFile), specifier);
  const stripped = base.replace(/\.(?:js|mjs|cjs)$/, "");
  const candidates = [
    base,
    `${stripped}.ts`,
    `${stripped}.tsx`,
    `${stripped}.js`,
    `${stripped}.json`,
    path.join(stripped, "index.ts"),
    path.join(stripped, "index.js"),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isFile()) ?? null;
}

function missingNodeSpecifiers(): string[] {
  const seen = new Set<string>();
  const queue = apiEntries();
  const missing: string[] = [];

  while (queue.length > 0) {
    const file = queue.pop();
    if (!file || seen.has(file) || !fs.existsSync(file) || file.endsWith(".json")) continue;
    seen.add(file);
    const source = fs.readFileSync(file, "utf8");
    for (const match of source.matchAll(importPattern)) {
      const specifier = match[1];
      const resolved = resolveRelative(file, specifier);
      if (!allowedExtension.test(specifier)) {
        missing.push(`${path.relative(projectRoot, file)} imports ${specifier}`);
      }
      if (resolved) queue.push(resolved);
    }
  }

  expect([...seen].some((file) => file.endsWith(`${path.sep}purchase-gate.ts`))).toBe(true);
  return missing;
}

describe("Node API ESM imports", () => {
  it("requires .js or .json on every relative import reached by api/", () => {
    expect(missingNodeSpecifiers()).toEqual([]);
  });

  it("keeps the workflow purchase gate on the catalog.js specifier", () => {
    const source = fs.readFileSync(path.join(projectRoot, "src/lib/workflows/purchase-gate.ts"), "utf8");
    expect(source).toContain('from "./catalog.js"');
    expect(source).not.toMatch(/from ["']\.\/catalog["']/);
  });
});
