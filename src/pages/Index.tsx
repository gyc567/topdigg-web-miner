import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { SEO } from "@/components/SEO";
import { useTranslation } from "react-i18next";
import { localizeText, normalizeLang } from "@/lib/locale";
import { blogDataSource } from "@/lib/blog-data";
import { aiProductsDataSource } from "@/lib/ai-products-data";
import { formatDate } from "@/lib/utils";
import { PhraseText } from "@/components/PhraseText";
import {
  makeSearchActionSchema,
  makeWebsiteSchema,
} from "@/lib/jsonld";

const Index = () => {
  const { t, i18n } = useTranslation();
  const currentLocale = normalizeLang(i18n.language);
  const latest = blogDataSource.getPosts().slice(0, 3).map(post => ({
    ...post, title: localizeText(post.title, currentLocale),
  }));
  const latestProducts = aiProductsDataSource.getPosts().slice(0, 3)
    .map(post => aiProductsDataSource.resolve(post, currentLocale));

  // A single homepage face takes precedence over the many site-wide CJK ranges.
  // Only public display text belongs in the Google Fonts URL.
  const displayText = [
    "TopDigg", t("home.heroTitle"), t("home.tkTitle"), t("home.workflowTitle"), t("home.latest"),
    t("home.latestAIProducts"), t("footer.aboutAuthor"),
    ...latest.map(post => post.title), ...latestProducts.map(post => post.title),
  ].join("");
  const glyphs = [...new Set(displayText)].sort().join("");
  // ZCOOL XiaoWei has no kana, so Japanese headings would mix it with fallback.
  const displayFamily = currentLocale === "ja" ? "Noto Serif JP" : "ZCOOL XiaoWei";
  return (
    <>
      <Helmet>
        <link
          rel="stylesheet"
          href={`https://fonts.googleapis.com/css2?family=${displayFamily.replaceAll(" ", "+")}&display=swap&text=${encodeURIComponent(glyphs)}`}
        />
      </Helmet>
      <SEO
        title={t("home.seoTitle")}
        description={t("home.seoDesc")}
        path="/"
        jsonLd={[
          makeWebsiteSchema(currentLocale),
          makeSearchActionSchema(),
        ]}
      />

      <section className="grid items-center gap-8 rounded-[1.75rem] border bg-card p-5 shadow-sm sm:p-8 md:grid-cols-[1.1fr_0.9fr] md:p-12">
        <div>
          <h1 className="text-[1.85rem] sm:text-4xl md:text-5xl leading-snug mb-4">
            <PhraseText text={t("home.heroTitle")} locale={currentLocale} />
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            {t("home.heroDesc")}
          </p>
          <div className="mt-8">
            <Link
              to="/blog"
              className="inline-flex items-center rounded-full px-5 py-2.5 bg-brand text-brand-foreground shadow hover:opacity-90 transition-colors"
            >
              {t("home.blogCta")}
            </Link>
          </div>
        </div>
        <img
          src="/cat-logo-hero.webp"
          alt={t("home.heroLogoAlt")}
          className="mx-auto h-auto w-full max-w-md"
          width={900}
          height={607}
          fetchPriority="high"
          decoding="async"
        />
      </section>

      <section className="mt-12 flex justify-center">
        <article className="warm-card p-6 w-full max-w-md">
          <h2 className="text-xl mb-2">{t("home.tkTitle")}</h2>
          <p className="text-sm text-muted-foreground mb-4">{t("home.tkDesc")}</p>
          <Link to="/tk-radar" className="mt-4 inline-flex text-sm text-[hsl(28_55%_28%)] hover:underline">
            {t("common.viewAll")}
          </Link>
        </article>
      </section>

      <section className="mt-12">
        <article className="warm-card p-6">
          <h2 className="text-xl mb-2">{t("home.workflowTitle")}</h2>
          <p className="text-sm text-muted-foreground mb-4">{t("home.workflowDesc")}</p>
          <Link to="/workflows" className="inline-flex text-sm text-[hsl(28_55%_28%)] hover:underline">
            {t("home.workflowCta")}
          </Link>
        </article>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl mb-4">{t("home.latest")}</h2>
        <div className="grid gap-6 md:grid-cols-2">
          {latest.map((post) => (
            <article key={post.slug} className="warm-card min-w-0 p-6">
              <h3 className="text-lg">
                <Link to={`/blog/${post.slug}`} className="hover:text-[hsl(28_55%_28%)] transition-colors">
                  {post.title}
                </Link>
              </h3>
              <p className="text-sm text-muted-foreground mt-2">{localizeText(post.description, currentLocale)}</p>
              <div className="mt-3 text-xs text-muted-foreground">
                <time dateTime={post.date}>{formatDate(post.date, currentLocale)}</time> · {post.author}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-2xl">{t("home.latestAIProducts")}</h2>
          <Link to="/ai-products" className="text-sm text-[hsl(28_55%_28%)] hover:underline">
            {t("common.viewAll")}
          </Link>
        </div>
        {latestProducts.length === 0 ? null : (
          <div className="grid gap-6 md:grid-cols-2">
            {latestProducts.map((post) => (
              <article key={post.slug} className="warm-card min-w-0 p-6">
                <h3 className="text-lg">
                  <Link to={`/ai-products/${post.slug}`} className="hover:text-[hsl(28_55%_28%)] transition-colors">
                    {post.title}
                  </Link>
                </h3>
                <p className="text-sm text-muted-foreground mt-2 line-clamp-3">{post.description}</p>
                {post.product && (
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">{post.product.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.product.category}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={post.date} className="tabular-nums">{formatDate(post.date, currentLocale)}</time>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
};

export default Index;
