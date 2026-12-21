import { useParams, Link } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { SEO } from "@/components/SEO";
import { siteConfig } from "@/config/site";
import { useTranslation } from "react-i18next";
import { normalizeLang, type SupportedLocale } from "@/lib/locale";
import { aiDailyDataSource } from "@/lib/ai-daily-data";
import { useSession } from "@/lib/auth-client";
import { ARTICLE_UNLOCK_CREDITS } from "@/config/paywall";
import MarkdownContent from "@/components/MarkdownContent";
import { makeBlogPostingSchema, makeBreadcrumbList, makeFAQPageSchema } from "@/lib/jsonld";
import { AdUnit } from "@/components/ads/AdUnit";
import { AIDailyPostHeader } from "@/components/ai-daily/AIDailyPostHeader";
import { AIDailyRelated } from "@/components/ai-daily/AIDailyRelated";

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
        const unlocked = await aiDailyDataSource.getReportWithContent(slug);
        if (unlocked) {
          setFullPost(unlocked);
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
    title: resolved.title, description: resolved.description, url: postPath,
    datePublished: post.date, authorName: post.author, tags: post.tags,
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
        <AIDailyPostHeader
          date={post.date}
          locale={currentLocale}
          title={resolved.title}
          description={resolved.description}
          tags={post.tags}
          source={{
            aggregator: post.source.aggregator,
            aggregator_url: post.source.aggregator_url,
            originalName: resolved.source.original.name,
          }}
          aggregatorLabel={t("aiDaily.aggregator")}
          originalHint={t("aiDaily.originalHint", "扫码关注公众号获取原文")}
          originalCaption={t("aiDaily.originalCaption", "原文出处：{{name}}", { name: resolved.source.original.name })}
          indexTitle={t("aiDaily.indexTitle")}
        />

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
        <AIDailyRelated currentSlug={post.slug} tags={post.tags} />
      </article>
    </>
  );
};

export default AIDailyPost;
