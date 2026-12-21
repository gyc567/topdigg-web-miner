import { useParams } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { SEO } from "@/components/SEO";
import { siteConfig } from "@/config/site";
import { useTranslation } from "react-i18next";
import { normalizeLang, localizeText, type SupportedLocale } from "@/lib/locale";
import { aiDailyDataSource } from "@/lib/ai-daily-data";
import { useSession } from "@/lib/auth-client";
import { ARTICLE_UNLOCK_CREDITS } from "@/config/paywall";
import type { AIDailyMeta } from "@/lib/ai-daily-data";
import MarkdownContent from "@/components/MarkdownContent";
import { makeBlogPostingSchema, makeBreadcrumbList, makeFAQPageSchema } from "@/lib/jsonld";
import { AuthorBio } from "@/components/AuthorBio";
import { AdUnit } from "@/components/ads/AdUnit";
import { PhraseText } from "@/components/PhraseText";
import { Badge } from "@/components/ui/badge";
import { ExternalLink as ExternalLinkIcon } from "lucide-react";
import { qrImageUrlWebp, qrImageUrlJpg } from "@/assets/qr";

// Related AI Daily reports: up to 3 sharing at least one tag, excluding current
function RelatedReports({ currentSlug, tags }: { currentSlug: string; tags: string[] }) {
  const { t, i18n } = useTranslation();
  const currentLocale = normalizeLang(i18n.language);
  const [allReports, setAllReports] = useState<AIDailyMeta[]>([]);

  useEffect(() => {
    aiDailyDataSource.getReportsLocalized(currentLocale).then(setAllReports);
  }, [currentLocale]);

  const related = useMemo(() => {
    return allReports
      .filter((r) => r.slug !== currentSlug && r.tags.some((tag) => tags.includes(tag)))
      .sort((a, b) => {
        const aMatch = a.tags.filter((t) => tags.includes(t)).length;
        const bMatch = b.tags.filter((t) => tags.includes(t)).length;
        return bMatch - aMatch;
      })
      .slice(0, 3);
  }, [allReports, currentSlug, tags]);

  if (related.length === 0) return null;

  return (
    <section className="border-t mt-12 pt-8">
      <h2 className="text-xl font-semibold mb-4">{t("aiDaily.related", "More AI Daily")}</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {related.map((report) => (
          <Link
            key={report.slug}
            to={`/ai-daily/${report.slug}`}
            className="block rounded-lg border p-4 hover:shadow-sm transition-shadow"
          >
            <h3 className="font-medium text-sm line-clamp-2 hover:text-brand transition-colors">
              {localizeText(report.title, currentLocale)}
            </h3>
            <time className="text-xs text-muted-foreground mt-2 block">{report.date}</time>
          </Link>
        ))}
      </div>
    </section>
  );
}

const AIDailyPost = () => {
  const { slug } = useParams();
  const { i18n, t } = useTranslation();
  const currentLocale = normalizeLang(i18n.language) as SupportedLocale;

  const { data: session } = useSession();
  const [redeeming, setRedeeming] = useState(false);
  const [redeemError, setRedeemError] = useState("");
  const meta = useMemo(
    () => (slug ? aiDailyDataSource.getReportBySlug(slug) : undefined),
    [slug]
  );
  const [fullPost, setFullPost] = useState<AIDailyPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug || !meta) {
      setLoading(false);
      setNotFound(true);
      return;
    }
    setLoading(true);
    setNotFound(false);
    // 付费栏目：全文由校验过权限的 API 返回；401/403 时保持 null → 下方 teaser + CTA。
    aiDailyDataSource.getReportWithContent(slug).then((post) => {
      setFullPost(post ?? null);
      setLoading(false);
    });
  }, [slug, meta]);

  if (loading) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        {t("post.loading", "Loading…")}
      </div>
    );
  }

  if (notFound || !meta) {
    return (
      <>
        <SEO title={t("post.notFoundTitle")} description={t("post.notFoundDesc")} path={`/ai-daily/${slug}`} noIndex />
        <div className="py-20 text-center text-muted-foreground">{t("post.notFoundMsg")}</div>
      </>
    );
  }

  const post = fullPost ?? meta;
  const denied = !fullPost;

  async function handleUnlock() {
    if (!slug) return;
    setRedeeming(true);
    setRedeemError("");
    try {
      const res = await fetch("/api/credits/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, section: "ai-daily" }),
      });
      if (res.ok) {
        const post = await aiDailyDataSource.getReportWithContent(slug);
        if (post) {
          setFullPost(post);
          return;
        }
      }
      const err = await res.json().catch(() => ({}));
      setRedeemError(
        err?.error === "Insufficient credits" ? t("paywall.insufficient") : t("paywall.redeemFailed")
      );
    } catch {
      setRedeemError(t("paywall.redeemFailed"));
    } finally {
      setRedeeming(false);
    }
  }
  const resolved = aiDailyDataSource.resolve(post, currentLocale);
  const postPath = `/ai-daily/${post.slug}`;

  const jsonLd = makeBlogPostingSchema({
    title: resolved.title,
    description: resolved.description,
    url: postPath,
    datePublished: post.date,
    authorName: post.author,
    tags: post.tags,
  });

  const breadcrumbs = [
    { name: "Home", url: `${siteConfig.baseUrl}/` },
    { name: t("aiDaily.indexTitle"), url: `${siteConfig.baseUrl}/ai-daily` },
    { name: resolved.title, url: `${siteConfig.baseUrl}${postPath}` },
  ];

  const breadcrumbSchema = makeBreadcrumbList(breadcrumbs);
  const faqSchema = makeFAQPageSchema({
    mainEntity: [
      { question: "What is AI Daily?", answer: "AI Daily is a daily newsletter that curates the most important AI news from Reddit, Twitter and other sources." },
      { question: "How often is AI Daily updated?", answer: "AI Daily is updated every day with the latest AI news and insights." },
      { question: "Can I contribute or suggest content?", answer: "Please contact us through our social media channels for contributions and suggestions." },
    ],
  });

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).replace(/\//g, '-');
  };

  return (
    <>
      <SEO
        title={resolved.title}
        description={resolved.description}
        path={postPath}
        type="article"
        jsonLd={[jsonLd, breadcrumbSchema, faqSchema]}
        breadcrumbs={breadcrumbs}
        publishedTime={post.date}
        author={post.author}
      />

      <article className="max-w-none">
        {/* AI Daily header */}
        <header className="mb-6 pb-6 border-b">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <span className="text-primary font-medium">{t("aiDaily.indexTitle")}</span>
            <span>·</span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
          </div>

          {/* Source info */}
          <div className="flex flex-wrap items-center gap-2 text-sm mb-4">
            <Badge variant="outline">
              {t("aiDaily.aggregator")}：
              {post.source.aggregator_url ? (
                <a
                  href={post.source.aggregator_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary ml-1 underline underline-offset-2"
                >
                  {post.source.aggregator}
                  <ExternalLinkIcon className="inline h-3 w-3 ml-0.5" />
                </a>
              ) : (
                <span className="ml-1">{post.source.aggregator}</span>
              )}
            </Badge>
            {resolved.source.original.name && resolved.source.original.name !== resolved.source.aggregator && (
              <figure className="mt-4 mb-6 max-w-sm">
                <picture>
                  <source srcSet={qrImageUrlWebp} type="image/webp" />
                  <img
                    src={qrImageUrlJpg}
                    alt={t("aiDaily.originalHint", "扫码关注公众号获取原文")}
                    width={1280}
                    height={467}
                    loading="eager"
                    fetchpriority="high"
                    decoding="async"
                    className="w-full h-auto rounded-2xl border-[3px] border-[hsl(33_78%_72%)] bg-[hsl(36_100%_96%)] p-2 shadow-sm"
                  />
                </picture>
                <figcaption className="mt-2 text-xs text-muted-foreground">
                  {t("aiDaily.originalCaption", "原文出处：{{name}}", { name: resolved.source.original.name })}
                </figcaption>
              </figure>
            )}
          </div>

          <h1 className="text-3xl mb-3 leading-snug"><PhraseText text={resolved.title} locale={currentLocale} /></h1>
          <p className="text-muted-foreground mb-4">{resolved.description}</p>

          <div className="flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        </header>

        {denied ? (
          <div
            data-paywall-locked
            className="my-8 rounded-2xl border border-[hsl(33_78%_72%)] bg-card p-8 text-center shadow-sm"
          >
            <p className="text-muted-foreground mb-4">{t("paywall.teaser")}</p>
            {session?.user ? (
              <div className="flex flex-col items-center gap-3">
                <Button onClick={handleUnlock} disabled={redeeming}>
                  {redeeming
                    ? "…"
                    : t("paywall.unlock", { cost: ARTICLE_UNLOCK_CREDITS })}
                </Button>
                {redeemError && (
                  <p className="text-sm text-destructive">{redeemError}</p>
                )}
                <p className="text-xs text-muted-foreground">{t("paywall.orSubscribe")}</p>
                <Link to="/checkout">
                  <Button variant="outline">{t("paywall.subscribe")}</Button>
                </Link>
              </div>
            ) : (
              <div className="flex flex-wrap justify-center gap-3">
                <Link to="/login">
                  <Button variant="outline">{t("paywall.login")}</Button>
                </Link>
                <Link to="/checkout">
                  <Button>{t("paywall.subscribe")}</Button>
                </Link>
              </div>
            )}
          </div>
        ) : (
          <>
            <MarkdownContent content={resolved.content || ""} className="mb-8" />
            <AdUnit />
          </>
        )}
        <div className="mt-8 pt-6 border-t">
          <Link to="/ai-daily">
            <Button variant="ghost" className="pl-0 hover:pl-2 transition-all">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("aiDaily.backToList", "返回日报列表")}
            </Button>
          </Link>
        </div>
        <AuthorBio />
        <RelatedReports currentSlug={post.slug} tags={post.tags} />
      </article>
    </>
  );
};

export default AIDailyPost;
