import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { normalizeLang, type SupportedLocale } from "@/lib/locale";
import { moneyLabDataSource, type MoneyLabMeta } from "@/lib/money-lab-data";
import { localizeText } from "@/lib/locale";
import MarkdownContent from "@/components/MarkdownContent";
import { SEO } from "@/components/SEO";
import { makeBlogPostingSchema } from "@/lib/jsonld";
import { siteConfig } from "@/config/site";
import { AdUnit } from "@/components/ads/AdUnit";
import { useSession } from "@/lib/auth-client";
import { PaywallLock } from "@/components/paywall/PaywallLock";
import { MoneyLabHeader } from "@/components/paywall/MoneyLabHeader";
import type { MoneyLabPost as MoneyLabPostData } from "@/config/site";

const MoneyLabPost = () => {
  const { slug } = useParams();
  const { i18n, t } = useTranslation();
  const currentLocale = normalizeLang(i18n.language) as SupportedLocale;
  const { data: session } = useSession();
  const [meta, setMeta] = useState<MoneyLabMeta | null>(null);
  const [fullPost, setFullPost] = useState<MoneyLabPostData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([
      moneyLabDataSource.getPostTeaser(slug),
      moneyLabDataSource.getPostWithContent(slug),
    ]).then(([teaser, post]) => {
      setMeta(teaser ?? null);
      setFullPost(post ?? null);
      setLoading(false);
    });
  }, [slug, session?.user?.id]);

  if (loading) {
    return <div className="py-20 text-center text-muted-foreground">{t("post.loading", "Loading…")}</div>;
  }

  if (!meta) {
    return (
      <>
        <SEO title={t("post.notFoundTitle")} description={t("post.notFoundDesc")} path={`/money-lab/${slug}`} noIndex />
        <div className="py-20 text-center text-muted-foreground">{t("post.notFoundMsg")}</div>
      </>
    );
  }

  const postPath = `/money-lab/${meta.slug}`;
  const title = localizeText(meta.title, currentLocale);
  const description = localizeText(meta.description, currentLocale);
  const breadcrumbs = [
    { name: "Home", url: `${siteConfig.baseUrl}/` },
    { name: t("moneyLab.indexTitle", "赚钱实验室"), url: `${siteConfig.baseUrl}/money-lab` },
    { name: title, url: `${siteConfig.baseUrl}${postPath}` },
  ];

  return (
    <>
      <SEO
        title={title}
        description={description}
        path={postPath}
        type="article"
        publishedTime={meta.date}
        author={meta.author}
        breadcrumbs={breadcrumbs}
        jsonLd={makeBlogPostingSchema({
          title,
          description,
          url: postPath,
          datePublished: meta.date,
          authorName: meta.author,
          tags: meta.tags,
          isAccessibleForFree: false,
        })}
      />
      <nav className="text-sm text-muted-foreground mb-6" aria-label="Breadcrumb">
        <ol className="flex items-center gap-2 flex-wrap">
          {breadcrumbs.map((crumb, idx) => (
            <li key={crumb.url} className="flex items-center gap-2">
              {idx > 0 && <span>/</span>}
              {idx === breadcrumbs.length - 1 ? (
                <span className="text-foreground">{crumb.name}</span>
              ) : (
                <a href={crumb.url} className="hover:text-foreground transition-colors">{crumb.name}</a>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <article>
        <MoneyLabHeader post={meta} />
        {fullPost ? (
          <>
            <MarkdownContent content={localizeText(fullPost.content, currentLocale)} className="mt-6" />
            <AdUnit />
          </>
        ) : (
          <PaywallLock
            section="money-lab"
            slug={meta.slug}
            signedIn={Boolean(session?.user)}
            onUnlocked={async () => {
              const post = await moneyLabDataSource.getPostWithContent(meta.slug);
              if (post) setFullPost(post);
            }}
          />
        )}
      </article>
    </>
  );
};

export default MoneyLabPost;
