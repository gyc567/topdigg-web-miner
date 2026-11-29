/**
 * blog-categories.ts
 *
 * Normalizes the mixed-language category labels carried by blog articles
 * ("Deep Dive", "深度解析", "レビュー", "Đánh giá", ...) into a fixed
 * vocabulary of slugs that the UI filter can match against.
 *
 * WHY THE SLUG VOCABULARY
 * -----------------------
 * Source articles carry ~590 distinct raw labels across 5 languages. The
 * filter (CategoryFilter) offers a fixed set of options and matches with
 * `post.categories.includes(slug)`. The build script therefore ships
 * *slugs* in blog-meta.json, not raw labels — otherwise the two vocabularies
 * never overlap and every filter option matches zero posts.
 *
 * The label -> slug mapping is generated from the actual sources by
 * scripts/gen-blog-category-map.mjs into src/lib/blog-category-map.json.
 * Both the Node build and this browser module read that one artifact, so
 * there is exactly one mapping and no drift between build and runtime.
 *
 * The mapping is built from two mechanisms:
 *   ① EXACT   — full-label -> slug, for labels whose substring match would
 *               be ambiguous (e.g. "AI" must not swallow "AI Agent").
 *   ② KEYWORD — substring match, for the long tail of localized labels.
 * Plus cross-locale inheritance: the 5 locale files of one article are
 * translations of each other with positionally aligned category slots, so
 * a label that resolves in any locale lends its concepts to its siblings.
 */

import type { LocalizedText } from "@/config/site";
import categoryMap from "./blog-category-map.json";

// ---------------------------------------------------------------------------
// Slug definitions — the fixed vocabulary the UI offers.
// Must stay in sync with SLUGS in scripts/lib/blog-category-map.mjs.
// ---------------------------------------------------------------------------

export const CATEGORY_SLUGS = [
  "ai-tools",
  "ai-agent",
  "ai-application",
  "ai-analysis",
  "deep-analysis",
  "open-source",
  "review",
  "software-eng",
  "dev-efficiency",
  "research-paper",
  "policy-industry",
  "web-dev",
  "developer-career",
  "daily-report",
  "tech-breakthrough",
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

/** Fallback slug for labels that resolve to no concept. */
export const CATEGORY_FALLBACK_SLUG = "analysis" as const;

const VALID_SLUGS = new Set<string>([...CATEGORY_SLUGS, CATEGORY_FALLBACK_SLUG]);

// ---------------------------------------------------------------------------
// Raw label -> slug(s)
// ---------------------------------------------------------------------------

const LABEL_TO_SLUGS = categoryMap.labelToSlugs as Record<string, string[]>;

export const isValidSlug = (v: string): v is CategorySlug =>
  CATEGORY_SLUGS.includes(v as CategorySlug);

/**
 * Resolve one raw label to its concept slugs.
 * Returns [] when the label is unknown.
 */
export const resolveCategorySlugs = (raw: string): string[] => {
  if (!raw) return [];
  const key = String(raw).trim();
  if (!key) return [];
  const hit = LABEL_TO_SLUGS[key];
  return hit ?? [];
};

/**
 * Normalize a list of raw labels into a de-duplicated, sorted list of slugs.
 * Unknown labels are dropped (the build already reports them).
 */
export const normalizeCategories = (raws: string[] | undefined | null): string[] => {
  if (!raws || raws.length === 0) return [];
  const out = new Set<string>();
  for (const raw of raws) {
    for (const slug of resolveCategorySlugs(raw)) {
      if (VALID_SLUGS.has(slug)) out.add(slug);
    }
  }
  return [...out].sort();
};

// ---------------------------------------------------------------------------
// Slug → i18n label
// ---------------------------------------------------------------------------

type CategoryLabelMap = Record<CategorySlug, LocalizedText>;

export const CATEGORY_LABEL: CategoryLabelMap = {
  "ai-tools":           { en: "AI Tools",           "zh-Hans": "AI 工具",      "zh-Hant": "AI 工具",      ja: "AI ツール",       vi: "Công cụ AI"          },
  "ai-agent":           { en: "AI Agent",           "zh-Hans": "AI 智能体",    "zh-Hant": "AI 智慧體",    ja: "AI エージェント",  vi: "Tác nhân AI"         },
  "ai-application":     { en: "AI Application",     "zh-Hans": "AI 应用",      "zh-Hant": "AI 應用",      ja: "AI 応用",         vi: "Ứng dụng AI"         },
  "ai-analysis":        { en: "AI Analysis",        "zh-Hans": "AI 分析",      "zh-Hant": "AI 分析",      ja: "AI 分析",         vi: "Phân tích AI"        },
  "deep-analysis":      { en: "Deep Analysis",      "zh-Hans": "深度解析",      "zh-Hant": "深度解析",      ja: "詳細分析",         vi: "Phân tích sâu"       },
  "open-source":        { en: "Open Source",        "zh-Hans": "开源项目",      "zh-Hant": "開源專案",      ja: "オープンソース",     vi: "Mã nguồn mở"        },
  "review":             { en: "Review",             "zh-Hans": "评测",         "zh-Hant": "評測",         ja: "レビュー",         vi: "Đánh giá"            },
  "software-eng":       { en: "Software Eng",       "zh-Hans": "软件工程",      "zh-Hant": "軟體工程",      ja: "ソフトウェア工学",  vi: "Kỹ nghệ phần mềm"    },
  "dev-efficiency":     { en: "Dev Efficiency",     "zh-Hans": "开发效率",      "zh-Hant": "開發效率",      ja: "開発効率",         vi: "Hiệu quả phát triển" },
  "research-paper":     { en: "Research Paper",     "zh-Hans": "论文解读",      "zh-Hant": "論文解讀",      ja: "論文解説",         vi: "Phân tích bài báo"   },
  "policy-industry":    { en: "Industry & Policy",  "zh-Hans": "行业洞察",      "zh-Hant": "行業洞察",      ja: "業界動向",         vi: "Ngành & Chính sách"  },
  "web-dev":            { en: "Web Dev",            "zh-Hans": "Web 开发",     "zh-Hant": "Web 開發",     ja: "Web 開発",        vi: "Phát triển Web"      },
  "developer-career":   { en: "Developer Career",   "zh-Hans": "开发者成长",    "zh-Hant": "開發者成長",    ja: "開発者の成長",      vi: "Sự nghiệp lập trình viên" },
  "daily-report":       { en: "Daily Report",       "zh-Hans": "每日报告",      "zh-Hant": "每日報告",      ja: "デイリーレポート",   vi: "Báo cáo hàng ngày"  },
  "tech-breakthrough":  { en: "Tech Breakthrough",  "zh-Hans": "技术突破",      "zh-Hant": "技術突破",      ja: "技術突破",         vi: "Đột phá công nghệ"   },
};

// ---------------------------------------------------------------------------
// "All" option (not a real slug)
// ---------------------------------------------------------------------------
export const CATEGORY_ALL_SLUG = "all";
export type CategoryFilterValue = CategorySlug | typeof CATEGORY_ALL_SLUG;
