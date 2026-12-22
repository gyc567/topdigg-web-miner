/**
 * Build script for Money Lab content.
 * Public output: metadata JSON for list/SEO.
 * When paywalled: full text goes to api/_gated/, never the client bundle.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import matter from "gray-matter";
import { isPaywalled } from "../src/config/paywall.ts";
import { writeGatedManifest, removeIfExists } from "./lib/gated-manifest.mjs";
import { writeMoneyLabTeasers } from "./lib/money-lab-teaser.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GATED = isPaywalled("money-lab");
const contentDir = path.join(__dirname, "../content/money-lab");
const dataOutputFile = path.join(__dirname, "../src/lib/money-lab-data.json");
const metaOutputFile = path.join(__dirname, "../src/lib/money-lab-meta.json");
const perSlugDir = path.join(__dirname, "../src/lib/money-lab-data");
const gatedJson = path.join(__dirname, "../api/_gated/money-lab-data.json");
const gatedModule = path.join(__dirname, "../api/_gated/money-lab-data.ts");
const DEFAULT_AUTHOR = "TopDigg";

function normalizeLocalized(value) {
  if (typeof value === "string") {
    return { "zh-Hans": value, "zh-Hant": value, en: value, ja: value, vi: value };
  }
  if (value && typeof value === "object") return value;
  return { "zh-Hans": "", "zh-Hant": "", en: "", ja: "", vi: "" };
}

function scanDirectory(dir, locale = null) {
  const items = [];
  if (!fs.existsSync(dir)) return items;
  for (const file of fs.readdirSync(dir)) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) items.push(...scanDirectory(filePath, file));
    else if (file.endsWith(".md")) {
      const { data, content } = matter(fs.readFileSync(filePath, "utf-8"));
      items.push({
        slug: file.replace(".md", ""),
        locale: locale || "zh-Hans",
        title: normalizeLocalized(data.title),
        description: normalizeLocalized(data.description),
        titleMap: data.title && typeof data.title === "object" ? data.title : null,
        descriptionMap: data.description && typeof data.description === "object" ? data.description : null,
        content,
        date: data.date || new Date().toISOString().split("T")[0],
        author: data.author || DEFAULT_AUTHOR,
        tags: data.tags || [],
        categories: data.categories || [],
        coverImage: data.coverImage || null,
        earnings: data.earnings || null,
        difficulty: data.difficulty || null,
        timeRequired: data.timeRequired || null,
      });
    }
  }
  return items;
}

function generateMoneyLabData() {
  const posts = {};
  for (const file of scanDirectory(contentDir)) {
    if (!posts[file.slug]) {
      posts[file.slug] = {
        slug: file.slug, title: {}, description: {}, content: {},
        date: file.date, author: file.author, tags: file.tags, categories: file.categories,
        coverImage: file.coverImage, earnings: file.earnings,
        difficulty: file.difficulty, timeRequired: file.timeRequired,
      };
    }
    // A locale folder owns that locale's title. Object frontmatter (used on the
    // zh-Hans source file) may also supply the other locales, without a plain
    // string from another folder overwriting them.
    if (file.titleMap) {
      for (const locale of ["zh-Hans", "zh-Hant", "en", "ja", "vi"]) {
        if (file.titleMap[locale]) posts[file.slug].title[locale] = file.titleMap[locale];
      }
    }
    if (file.descriptionMap) {
      for (const locale of ["zh-Hans", "zh-Hant", "en", "ja", "vi"]) {
        if (file.descriptionMap[locale]) posts[file.slug].description[locale] = file.descriptionMap[locale];
      }
    }
    posts[file.slug].title[file.locale] =
      (file.titleMap && file.titleMap[file.locale]) ||
      file.title[file.locale] ||
      posts[file.slug].title[file.locale] ||
      "";
    posts[file.slug].description[file.locale] =
      (file.descriptionMap && file.descriptionMap[file.locale]) ||
      file.description[file.locale] ||
      posts[file.slug].description[file.locale] ||
      "";
    posts[file.slug].content[file.locale] = file.content;
  }

  const sortedPosts = Object.values(posts).sort((a, b) => new Date(b.date) - new Date(a.date));
  for (const post of sortedPosts) {
    const hasTitle = Object.values(post.title).some(Boolean);
    const hasDesc = Object.values(post.description).some(Boolean);
    if (!hasTitle || !hasDesc) {
      console.error(`❌ Post "${post.slug}" is missing ${!hasTitle ? "title" : "description"}`);
      process.exit(1);
    }
  }

  const blogData = { posts: sortedPosts };
  const blogMeta = { posts: sortedPosts.map(({ content, ...meta }) => meta) };
  fs.writeFileSync(metaOutputFile, JSON.stringify(blogMeta, null, 2));
  writeMoneyLabTeasers(path.join(__dirname, "../src/lib/money-lab-teaser"), sortedPosts);

  if (GATED) {
    writeGatedManifest({
      jsonFile: gatedJson,
      moduleFile: gatedModule,
      data: blogData,
      comment: "Gated Money Lab full content. Bundled ONLY into api/content/money-lab/[slug].ts.",
    });
    removeIfExists(dataOutputFile);
    removeIfExists(perSlugDir);
    console.log(`🔒 GATED money-lab: wrote api/_gated/ (${blogData.posts.length} posts)`);
  } else {
    fs.writeFileSync(dataOutputFile, JSON.stringify(blogData, null, 2));
    fs.mkdirSync(perSlugDir, { recursive: true });
    for (const f of fs.readdirSync(perSlugDir)) {
      if (f.endsWith(".json")) fs.unlinkSync(path.join(perSlugDir, f));
    }
    for (const post of sortedPosts) {
      fs.writeFileSync(path.join(perSlugDir, `${post.slug}.json`), JSON.stringify(post, null, 2));
    }
    console.log(`✅ Generated money-lab data with ${blogData.posts.length} posts`);
  }

  for (const locale of ["zh-Hans", "zh-Hant", "en", "ja", "vi"]) {
    const localizedMeta = {
      posts: sortedPosts.map(({ content, title, description, ...meta }) => ({
        ...meta,
        title: title[locale] || title["zh-Hans"] || title.en || Object.values(title).find(Boolean) || "",
        description:
          description[locale] || description["zh-Hans"] || description.en || Object.values(description).find(Boolean) || "",
      })),
    };
    fs.writeFileSync(
      path.join(__dirname, `../src/lib/money-lab-meta-${locale}.json`),
      JSON.stringify(localizedMeta, null, 2),
    );
  }
}

generateMoneyLabData();
