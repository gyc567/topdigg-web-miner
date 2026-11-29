#!/usr/bin/env node
/**
 * gen-blog-category-map.mjs
 *
 * Scans all blog source articles and emits the label -> slug mapping at
 * src/lib/blog-category-map.json.
 *
 * Run:  node scripts/gen-blog-category-map.mjs
 * Then: node scripts/build-blog.js
 *
 * Two mapping layers are produced:
 *   ① EXACT   — labels whose substring match would be ambiguous
 *               ("AI" must not swallow "AI Agent"). Keys are the raw labels
 *               found in the sources, so they are locale-exact.
 *   ② KEYWORD — substring rules for the long tail of localized labels.
 *
 * The generator resolves every label that actually appears in the sources and
 * reports any label that resolves to zero concepts. A zero-hit label is a
 * build-time warning, not a silent pass.
 */
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { fileURLToPath } from 'url';
import { EXACT, KEYWORDS, SLUGS, resolveConcepts, expandLabels } from './lib/blog-category-map.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.join(__dirname, '..');
const contentDir = path.join(ROOT, 'content/blog');
const articlesDir = path.join(ROOT, 'articles');
const outFile = path.join(ROOT, 'src/lib/blog-category-map.json');

const VALID = new Set(SLUGS);

function collect(dir, recursive = true) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir)) {
    const p = path.join(dir, entry);
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      if (recursive) out.push(...collect(p, recursive));
    } else if (entry.endsWith('.md')) {
      out.push(p);
    }
  }
  return out;
}

const files = [...collect(contentDir), ...collect(articlesDir)];

const labelCount = new Map(); // label -> occurrence count
const labelLocales = new Map(); // label -> Set(locale)
const postLabels = new Map(); // postSlug -> { locale -> [label] }

for (const f of files) {
  const raw = fs.readFileSync(f, 'utf-8');
  const { data } = matter(raw);
  // A single YAML list item may hold several comma-separated labels
  // (e.g. "- AI Tools, Design Systems, Tech Architecture"). Split them.
  const cats = expandLabels(data.categories);
  // Locale = first path segment under content/blog. Articles may live in a
  // date subfolder (content/blog/en/2026-10-12/x.md), so the immediate parent
  // is NOT the locale. Files under articles/ are zh-Hans by convention.
  const rel = path.relative(contentDir, f);
  const locale = rel.startsWith('..')
    ? 'zh-Hans'
    : rel.split(path.sep)[0];
  const postSlug = path.basename(f, '.md');
  if (!postLabels.has(postSlug)) postLabels.set(postSlug, {});
  const perLocale = postLabels.get(postSlug);
  if (!perLocale[locale]) perLocale[locale] = [];

  for (const c of cats) {
    const label = String(c).trim();
    if (!label) continue;
    labelCount.set(label, (labelCount.get(label) ?? 0) + 1);
    if (!labelLocales.has(label)) labelLocales.set(label, new Set());
    labelLocales.get(label).add(locale);
    perLocale[locale].push(label);
  }
}

// ---------------------------------------------------------------------------
// Resolve every label; drop EXACT rules that never matched (keep the file
// honest and small) and report zero-hit labels.
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// Resolve every label directly.
// ---------------------------------------------------------------------------
const direct = new Map(); // label -> Set<slug>
for (const label of labelCount.keys()) {
  direct.set(label, new Set(resolveConcepts(label).filter((s) => VALID.has(s))));
}

// ---------------------------------------------------------------------------
// Cross-locale translation-cluster inheritance.
//
// The 5 locale files of one article are translations of each other, and their
// `categories` lists are positionally aligned (slot 0 of ja <-> slot 0 of en).
// So if ANY slot in that alignment resolves, every label in the same slot
// inherits the union of concepts.
//
// This is data-driven: it fixes labels we never enumerated (e.g. "開源專案"
// vs "開源项目") without hand-listing locale variants.
// ---------------------------------------------------------------------------
const clusters = new Map(); // postSlug -> [ {locale,label}[], ... ] per slot
for (const [postSlug, perLocale] of postLabels) {
  const locales = Object.keys(perLocale);
  const maxLen = Math.max(...locales.map((l) => perLocale[l].length), 0);
  for (let i = 0; i < maxLen; i++) {
    const members = [];
    for (const l of locales) {
      const lab = perLocale[l][i];
      if (lab) members.push(lab);
    }
    if (members.length) clusters.set(`${postSlug}#${i}`, members);
  }
}

// Iterate to a fixed point: a cluster whose members gained concepts can
// propagate further on the next pass.
//
// IMPORTANT — inheritance is GAP-FILLING ONLY.
//
// It resolves labels we never enumerated (e.g. "開源專案" / "深掘り" /
// "Best Practices"), by borrowing the concept from the same slot of a
// sibling locale.
//
// It must NOT add concepts to a label that already resolves on its own.
// Doing so is a category-pollution bug: "Deep Dive" resolves directly to
// [deep-analysis], but one article whose sibling locale listed it next to
// "AI Tools" would union in ai-tools + review, and because the mapping is
// GLOBAL, every article using "Deep Dive" would inherit those too —
// inflating filter counts (ai-tools would match ~63% of all posts).
//
// So: a resolved label keeps exactly its own direct concepts. Only an
// UNRESOLVED label (empty set) may borrow from its cluster.
for (let pass = 0; pass < 8; pass++) {
  let changed = 0;
  for (const members of clusters.values()) {
    const union = new Set();
    for (const lab of members) for (const s of direct.get(lab) ?? []) union.add(s);
    if (union.size === 0) continue;
    for (const lab of members) {
      const cur = direct.get(lab);
      // Gap-fill only: skip labels that already resolved on their own.
      if (cur.size > 0) continue;
      const before = cur.size;
      for (const s of union) cur.add(s);
      if (cur.size !== before) changed++;
    }
  }
  if (changed === 0) break;
}

const resolved = {};
const unresolved = [];
const usedExact = new Set();

for (const [label, count] of labelCount) {
  const slugs = [...(direct.get(label) ?? [])].sort();
  if (slugs.length === 0) {
    unresolved.push({ label, count });
    continue;
  }
  resolved[label] = slugs;
  if (EXACT[label]) usedExact.add(label);
}

// Keep only EXACT rules that were actually exercised.
const exactUsed = {};
for (const [k, v] of Object.entries(EXACT)) {
  if (usedExact.has(k)) exactUsed[k] = v;
}

const payload = {
  slugs: SLUGS,
  // label -> slugs
  labelToSlugs: resolved,
  // raw label -> single slug (only for labels with exactly one concept);
  // kept separate so the UI can display a stable primary category.
  labelToPrimary: Object.fromEntries(
    Object.entries(resolved)
      .filter(([, s]) => s.length === 1)
      .map(([k, s]) => [k, s[0]])
  ),
  exact: exactUsed,
  keywords: KEYWORDS,
};

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(payload, null, 1));

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------
const labels = Object.keys(resolved).length;
const total = [...labelCount.values()].reduce((a, b) => a + b, 0);
const covered = total - unresolved.reduce((a, u) => a + u.count, 0);

console.log(`✅ Generated ${path.relative(ROOT, outFile)}`);
console.log(`   labels: ${labels}/${labelCount.size} resolved  (${covered}/${total} assignments = ${((covered / total) * 100).toFixed(1)}%)`);
console.log(`   exact rules used: ${Object.keys(exactUsed).length}/${Object.keys(EXACT).length}`);

if (unresolved.length) {
  console.log(`\n⚠️  ${unresolved.length} label(s) resolve to 0 concepts (fall back to "analysis"):`);
  for (const u of unresolved.sort((a, b) => b.count - a.count)) {
    console.log(`     ${String(u.count).padStart(3)}  ${u.label}  [${[...labelLocales.get(u.label)].join(', ')}]`);
  }
  process.exitCode = 0; // reported, not fatal — build proceeds with fallback
}
