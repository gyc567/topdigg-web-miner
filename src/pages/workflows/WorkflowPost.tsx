import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";
import { PurchaseClosed } from "@/components/workflows/PurchaseClosed";
import { listedWorkflow, WORKFLOW_PRICE_CNY, WORKFLOW_PRICE_USD } from "@/lib/workflows/catalog";

export default function WorkflowPost() {
  const { slug = "" } = useParams();
  const { t } = useTranslation();
  const item = listedWorkflow(slug);

  if (!item) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16">
        <SEO title={t("workflows.missingTitle")} description={t("workflows.missingDesc")} path={`/workflows/${slug}`} noIndex />
        <h1 className="text-2xl font-bold">{t("workflows.missingTitle")}</h1>
        <p className="mt-3 text-muted-foreground">{t("workflows.missingDesc")}</p>
        <Link to="/workflows" className="mt-6 inline-block text-primary hover:underline">
          {t("workflows.back")}
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <SEO
        title={t(`workflows.items.${item.slug}.name`)}
        description={t(`workflows.items.${item.slug}.summary`)}
        path={`/workflows/${item.slug}`}
      />
      <h1 className="text-3xl font-bold">{t(`workflows.items.${item.slug}.name`)}</h1>
      <p className="mt-3 text-muted-foreground">{t(`workflows.items.${item.slug}.summary`)}</p>
      <p className="mt-4 text-sm">{t("workflows.price", { usd: WORKFLOW_PRICE_USD, cny: WORKFLOW_PRICE_CNY })}</p>
      <section className="mt-6 space-y-2 text-sm">
        <h2 className="text-lg font-medium">{t("workflows.previewTitle")}</h2>
        <p>{t(`workflows.items.${item.slug}.preview`)}</p>
        <p>{t("workflows.tools", { tools: item.tools.join(" / ") })}</p>
        <p>{t("workflows.buyerPaysTools")}</p>
      </section>
      <div className="mt-8">
        <PurchaseClosed />
      </div>
      <Link to={`/workflows/${item.slug}/install`} className="mt-6 inline-block text-sm text-primary hover:underline">
        {t("workflows.installLink")}
      </Link>
    </div>
  );
}
