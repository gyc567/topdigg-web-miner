import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";
import { PurchaseClosed } from "@/components/workflows/PurchaseClosed";
import { listedWorkflows, WORKFLOW_PRICE_CNY, WORKFLOW_PRICE_USD } from "@/lib/workflows/catalog";

export default function WorkflowIndex() {
  const { t } = useTranslation();
  const items = listedWorkflows();

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <SEO title={t("workflows.seoTitle")} description={t("workflows.seoDesc")} path="/workflows" />
      <h1 className="text-3xl font-bold">{t("workflows.title")}</h1>
      <p className="mt-3 text-muted-foreground">{t("workflows.lead")}</p>
      <p className="mt-4 text-sm">
        {t("workflows.price", { usd: WORKFLOW_PRICE_USD, cny: WORKFLOW_PRICE_CNY })}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{t("workflows.rmbNote")}</p>
      <p className="mt-2 text-sm text-muted-foreground">{t("workflows.membershipSeparate")}</p>

      {items.length === 0 ? (
        <p className="mt-8 rounded-lg border p-4 text-sm" data-workflow-shelf="empty">
          {t("workflows.empty")}
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {items.map((item) => (
            <li key={item.slug} className="rounded-lg border p-4">
              <Link to={`/workflows/${item.slug}`} className="text-lg font-medium hover:underline">
                {t(`workflows.items.${item.slug}.name`)}
              </Link>
              <p className="mt-2 text-sm text-muted-foreground">{t(`workflows.items.${item.slug}.summary`)}</p>
            </li>
          ))}
        </ul>
      )}

      <section className="mt-8 space-y-2 text-sm text-muted-foreground">
        <h2 className="text-lg font-medium text-foreground">{t("workflows.rulesTitle")}</h2>
        <p>{t("workflows.loginRule")}</p>
        <p>{t("workflows.refundRule")}</p>
        <p>{t("workflows.licenseRule")}</p>
        <p>{t("workflows.outputRule")}</p>
      </section>

      <div className="mt-8">
        <PurchaseClosed />
      </div>
    </div>
  );
}
