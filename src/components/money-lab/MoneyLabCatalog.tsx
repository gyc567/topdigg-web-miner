import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDeferredValue } from "react";
import { useTranslation } from "react-i18next";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { normalizeLang, type SupportedLocale } from "@/lib/locale";
import type { MoneyLabMeta } from "@/lib/money-lab-data";
import {
  MONEY_LAB_CATEGORY_ALL,
  MONEY_LAB_CATEGORY_ORDER,
  MONEY_LAB_PAGE_SIZE,
  moneyLabMatchesQuery,
} from "@/lib/money-lab-filter";
import {
  canonicalCategory,
  difficultyTone,
  localizeCategory,
  localizeDifficulty,
  localizeTag,
  localizeTimeRequired,
} from "@/lib/money-lab-labels";
import { localizeText } from "@/lib/locale";
import { formatDate } from "@/lib/utils";

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: "bg-[hsl(42_70%_86%)] text-[hsl(28_55%_28%)]",
  medium: "bg-[hsl(36_80%_78%)] text-[hsl(24_60%_26%)]",
  hard: "bg-[hsl(18_55%_82%)] text-[hsl(12_50%_28%)]",
};

export function MoneyLabCatalog({ posts }: { posts: MoneyLabMeta[] }) {
  const { t, i18n } = useTranslation();
  const locale = normalizeLang(i18n.language) as SupportedLocale;
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery, 150);
  const deferredQuery = useDeferredValue(debouncedQuery);
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState(MONEY_LAB_CATEGORY_ALL);
  const [currentPage, setCurrentPage] = useState(1);
  const resultRef = useRef<HTMLDivElement>(null);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    posts.forEach((p) => p.tags.forEach((tag) => tagSet.add(tag)));
    return Array.from(tagSet).sort();
  }, [posts]);

  const categoryOptions = useMemo(() => {
    const ids = new Set(posts.flatMap((post) => post.categories.map(canonicalCategory)));
    return [
      ...MONEY_LAB_CATEGORY_ORDER.filter((id) => ids.has(id)),
      ...[...ids].filter((id) => !MONEY_LAB_CATEGORY_ORDER.includes(id)),
    ];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (selectedCategory !== MONEY_LAB_CATEGORY_ALL && !post.categories.map(canonicalCategory).includes(selectedCategory)) {
        return false;
      }
      if (selectedTags.size > 0 && ![...selectedTags].every((tag) => post.tags.includes(tag))) return false;
      if (deferredQuery.trim() && !moneyLabMatchesQuery(post, deferredQuery)) return false;
      return true;
    });
  }, [posts, deferredQuery, selectedTags, selectedCategory]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedQuery, selectedTags, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / MONEY_LAB_PAGE_SIZE));
  const paginatedPosts = filteredPosts.slice((currentPage - 1) * MONEY_LAB_PAGE_SIZE, currentPage * MONEY_LAB_PAGE_SIZE);
  const hasFilters = Boolean(searchQuery.trim() || selectedTags.size > 0 || selectedCategory !== MONEY_LAB_CATEGORY_ALL);

  return (
    <div data-money-lab-catalog>
      <div className="mb-6">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t("moneyLab.searchPlaceholder", "搜索案例...")}
          aria-label={t("moneyLab.searchAriaLabel", "搜索赚钱实验室案例")}
          className="w-full md:w-80 px-4 py-2 rounded-full border border-input bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring/60"
        />
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setSelectedCategory(MONEY_LAB_CATEGORY_ALL)}
          className={`px-3 py-1 rounded-full text-sm ${selectedCategory === MONEY_LAB_CATEGORY_ALL ? "bg-brand text-brand-foreground" : "bg-muted text-muted-foreground"}`}
        >
          {t("blog.allCategories", "全部")}
        </button>
        {categoryOptions.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1 rounded-full text-sm ${selectedCategory === cat ? "bg-brand text-brand-foreground" : "bg-[hsl(36_80%_88%)] text-[hsl(24_55%_28%)]"}`}
          >
            {localizeCategory(cat, locale)}
          </button>
        ))}
      </div>
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {allTags.slice(0, 12).map((tag) => (
            <button
              key={tag}
              onClick={() =>
                setSelectedTags((prev) => {
                  const next = new Set(prev);
                  if (next.has(tag)) next.delete(tag);
                  else next.add(tag);
                  return next;
                })
              }
              className={`px-2 py-0.5 rounded text-xs ${selectedTags.has(tag) ? "bg-brand text-brand-foreground" : "bg-muted text-muted-foreground"}`}
            >
              {localizeTag(tag, locale)}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between mb-4" ref={resultRef}>
        <p className="text-sm text-muted-foreground">
          {debouncedQuery !== deferredQuery
            ? t("blog.searching", "搜索中...")
            : t("blog.resultsCount", "找到 {{count}} 个案例", { count: filteredPosts.length })}
        </p>
        {hasFilters && (
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedTags(new Set());
              setSelectedCategory(MONEY_LAB_CATEGORY_ALL);
              setCurrentPage(1);
            }}
            className="text-sm text-primary hover:underline"
          >
            {t("blog.clearAll", "清除筛选")}
          </button>
        )}
      </div>
      {paginatedPosts.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <p>{t("blog.noResults", "未找到案例")}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paginatedPosts.map((post) => (
            <Link key={post.slug} to={`/money-lab/${post.slug}`} className="group warm-card p-5 flex flex-col gap-3 bg-[hsl(40_100%_98%)]">
              <div className="flex items-center gap-2 flex-wrap">
                {post.categories.map((cat) => (
                  <span key={cat} className="px-2 py-0.5 rounded-full text-xs font-medium bg-[hsl(40_90%_82%)] text-[hsl(24_60%_24%)]">
                    {localizeCategory(cat, locale)}
                  </span>
                ))}
                {post.difficulty && (
                  <span className={`px-2 py-0.5 rounded text-xs ${DIFFICULTY_COLORS[difficultyTone(post.difficulty)] || "bg-muted text-muted-foreground"}`}>
                    {localizeDifficulty(post.difficulty, locale)}
                  </span>
                )}
              </div>
              <h2 className="text-lg group-hover:text-[hsl(30_80%_34%)] line-clamp-2">{localizeText(post.title, locale)}</h2>
              <div className="flex items-center gap-3 text-xs flex-wrap">
                {post.earnings && <span className="text-[hsl(28_70%_32%)] font-semibold">{post.earnings}</span>}
                {post.timeRequired && <span>{localizeTimeRequired(post.timeRequired, locale)}</span>}
                <span className="ml-auto text-muted-foreground">{formatDate(post.date, locale)}</span>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2 flex-1">{localizeText(post.description, locale)}</p>
            </Link>
          ))}
        </div>
      )}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1 rounded border text-sm disabled:opacity-50">←</button>
          <span className="text-sm text-muted-foreground">{t("blog.pageOf", "第 {{page}} 页，共 {{total}} 页", { page: currentPage, total: totalPages })}</span>
          <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-3 py-1 rounded border text-sm disabled:opacity-50">→</button>
        </div>
      )}
    </div>
  );
}
