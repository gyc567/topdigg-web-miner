import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useDeferredValue } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { normalizeLang, type SupportedLocale } from "@/lib/locale";
import { moneyLabDataSource, type MoneyLabMeta } from "@/lib/money-lab-data";
import { localizeText } from "@/lib/locale";
import { SEO } from "@/components/SEO";
import { makeCollectionPageSchema } from "@/lib/jsonld";
import { formatDate } from "@/lib/utils";
import {
  canonicalCategory,
  difficultyTone,
  localizeCategory,
  localizeDifficulty,
  localizeTag,
  localizeTimeRequired,
} from "@/lib/money-lab-labels";

const POSTS_PER_PAGE = 12;
const CATEGORY_ALL_SLUG = "all";
const CATEGORY_ORDER = ["commerce", "skill", "tools", "payment", "info", "method", "review"];

const DIFFICULTY_COLORS: Record<string, string> = {
  easy: "bg-[hsl(42_70%_86%)] text-[hsl(28_55%_28%)]",
  medium: "bg-[hsl(36_80%_78%)] text-[hsl(24_60%_26%)]",
  hard: "bg-[hsl(18_55%_82%)] text-[hsl(12_50%_28%)]",
};

function matchesQuery(post: MoneyLabMeta, query: string): boolean {
  const q = query.toLowerCase();
  return (
    localizeText(post.title, "zh-Hans").toLowerCase().includes(q) ||
    localizeText(post.title, "en").toLowerCase().includes(q) ||
    localizeText(post.description, "zh-Hans").toLowerCase().includes(q) ||
    localizeText(post.description, "en").toLowerCase().includes(q) ||
    post.tags.some((tag) => tag.toLowerCase().includes(q) || localizeTag(tag, "zh-Hans").toLowerCase().includes(q))
  );
}

const MoneyLabIndex = () => {
  const { t, i18n } = useTranslation();
  const currentLocale = normalizeLang(i18n.language);

  const [posts, setPosts] = useState<MoneyLabMeta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    moneyLabDataSource.getPostsLocalized(currentLocale as SupportedLocale).then((localized) => {
      setPosts(localized);
      setLoading(false);
    });
  }, [currentLocale]);

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebouncedValue(searchQuery, 150);
  const deferredQuery = useDeferredValue(debouncedQuery);
  const [selectedTags, setSelectedTags] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState(CATEGORY_ALL_SLUG);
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
      ...CATEGORY_ORDER.filter((id) => ids.has(id)),
      ...[...ids].filter((id) => !CATEGORY_ORDER.includes(id)),
    ];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (selectedCategory !== CATEGORY_ALL_SLUG && !post.categories.map(canonicalCategory).includes(selectedCategory)) {
        return false;
      }
      if (selectedTags.size > 0) {
        if (![...selectedTags].every((tag) => post.tags.includes(tag))) {
          return false;
        }
      }
      if (deferredQuery.trim() && !matchesQuery(post, deferredQuery)) {
        return false;
      }
      return true;
    });
  }, [posts, deferredQuery, selectedTags, selectedCategory]);

  const isSearching = debouncedQuery !== deferredQuery;

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
  const paginatedPosts = filteredPosts.slice(startIndex, startIndex + POSTS_PER_PAGE);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedQuery, selectedTags, selectedCategory]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

  const clearAll = () => {
    setSearchQuery("");
    setSelectedTags(new Set());
    setSelectedCategory(CATEGORY_ALL_SLUG);
    setCurrentPage(1);
    resultRef.current?.scrollIntoView({ block: "nearest" });
  };

  const hasFilters = searchQuery.trim() || selectedTags.size > 0 || selectedCategory !== CATEGORY_ALL_SLUG;

  if (loading) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        {t("post.loading", "Loading…")}
      </div>
    );
  }

  return (
    <>
      <SEO
        title={t("moneyLab.indexTitle", "零门槛赚钱实验室")}
        description={t("moneyLab.indexDesc", "分享真实可复制的零门槛赚钱案例")}
        path="/money-lab"
        breadcrumbs={[
          { name: "Home", url: "https://www.topdigg.com/" },
          { name: t("moneyLab.indexTitle", "零门槛赚钱实验室"), url: "https://www.topdigg.com/money-lab" },
        ]}
        jsonLd={
          posts.length > 0
            ? makeCollectionPageSchema({
                title: t("moneyLab.indexTitle", "零门槛赚钱实验室"),
                description: t("moneyLab.indexDesc", "分享真实可复制的零门槛赚钱案例"),
                url: "/money-lab",
                items: posts.map((p, i) => ({
                  name: localizeText(p.title, currentLocale as SupportedLocale),
                  url: `https://www.topdigg.com/money-lab/${p.slug}`,
                  position: i + 1,
                })),
              })
            : undefined
        }
      />
      <header className="mb-8">
        <h1 className="text-3xl">{t("moneyLab.indexTitle", "零门槛赚钱实验室")}</h1>
        <p className="text-muted-foreground mt-2">{t("moneyLab.indexDesc", "分享真实可复制的零门槛赚钱案例")}</p>
      </header>

      {/* Search */}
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

      {/* Category filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setSelectedCategory(CATEGORY_ALL_SLUG)}
          className={`px-3 py-1 rounded-full text-sm transition-colors ${
            selectedCategory === CATEGORY_ALL_SLUG
              ? "bg-brand text-brand-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          {t("blog.allCategories", "全部")}
        </button>
        {categoryOptions.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              selectedCategory === cat
                ? "bg-brand text-brand-foreground"
                : "bg-[hsl(36_80%_88%)] text-[hsl(24_55%_28%)] hover:bg-[hsl(36_80%_82%)]"
            }`}
          >
            {localizeCategory(cat, currentLocale as SupportedLocale)}
          </button>
        ))}
      </div>

      {/* Tag filters */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {allTags.slice(0, 12).map((tag) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`px-2 py-0.5 rounded text-xs transition-colors ${
                selectedTags.has(tag)
                  ? "bg-brand text-brand-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {localizeTag(tag, currentLocale as SupportedLocale)}
            </button>
          ))}
        </div>
      )}

      {/* Results count & clear */}
      <div className="flex items-center justify-between mb-4" ref={resultRef}>
        <p className="text-sm text-muted-foreground">
          {isSearching ? t("blog.searching", "搜索中...") : t("blog.resultsCount", "找到 {{count}} 个案例", { count: filteredPosts.length })}
        </p>
        {hasFilters && (
          <button onClick={clearAll} className="text-sm text-primary hover:underline">
            {t("blog.clearAll", "清除筛选")}
          </button>
        )}
      </div>

      {/* Post grid */}
      {paginatedPosts.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <p>{t("blog.noResults", "未找到案例")}</p>
          <p className="text-sm mt-1">{t("blog.noResultsHint", "尝试其他关键词或清除筛选")}</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paginatedPosts.map((post) => (
            <Link
              key={post.slug}
              to={`/money-lab/${post.slug}`}
              className="group warm-card p-5 flex flex-col gap-3 bg-[hsl(40_100%_98%)]"
            >
              {/* Header: category + difficulty */}
              <div className="flex items-center gap-2 flex-wrap">
                {post.categories.map((cat) => (
                  <span
                    key={cat}
                    className="px-2 py-0.5 rounded-full text-xs font-medium bg-[hsl(40_90%_82%)] text-[hsl(24_60%_24%)]"
                  >
                    {localizeCategory(cat, currentLocale as SupportedLocale)}
                  </span>
                ))}
                {post.difficulty && (
                  <span className={`px-2 py-0.5 rounded text-xs ${DIFFICULTY_COLORS[difficultyTone(post.difficulty)] || "bg-muted text-muted-foreground"}`}>
                    {localizeDifficulty(post.difficulty, currentLocale as SupportedLocale)}
                  </span>
                )}
              </div>

              <h2 className="text-lg group-hover:text-[hsl(30_80%_34%)] transition-colors line-clamp-2">
                {localizeText(post.title, currentLocale as SupportedLocale)}
              </h2>

              <div className="flex items-center gap-3 text-xs flex-wrap">
                {post.earnings && (
                  <span className="flex items-center gap-1 text-[hsl(28_70%_32%)] font-semibold">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {post.earnings}
                  </span>
                )}
                {post.timeRequired && (
                  <span className="flex items-center gap-1">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {localizeTimeRequired(post.timeRequired, currentLocale as SupportedLocale)}
                  </span>
                )}
                <span className="ml-auto text-muted-foreground">{formatDate(post.date, currentLocale as SupportedLocale)}</span>
              </div>

              <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
                {localizeText(post.description, currentLocale as SupportedLocale)}
              </p>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 rounded border text-sm disabled:opacity-50 hover:bg-muted transition-colors"
          >
            ←
          </button>
          <span className="text-sm text-muted-foreground">
            {t("blog.pageOf", "第 {{page}} 页，共 {{total}} 页", { page: currentPage, total: totalPages })}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 rounded border text-sm disabled:opacity-50 hover:bg-muted transition-colors"
          >
            →
          </button>
        </div>
      )}
    </>
  );
};

export default MoneyLabIndex;
