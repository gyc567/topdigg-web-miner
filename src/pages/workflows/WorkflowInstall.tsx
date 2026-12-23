import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { SEO } from "@/components/SEO";
import { useSession } from "@/lib/auth-client";
import { listedWorkflow } from "@/lib/workflows/catalog";

export default function WorkflowInstall() {
  const { slug = "" } = useParams();
  const { t } = useTranslation();
  const { data: session, isPending } = useSession();
  const item = listedWorkflow(slug);

  if (!item) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16">
        <h1 className="text-2xl font-bold">{t("workflows.missingTitle")}</h1>
        <p className="mt-3 text-muted-foreground">{t("workflows.missingDesc")}</p>
        <Link to="/workflows" className="mt-6 inline-block text-primary hover:underline">{t("workflows.back")}</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-3xl px-4 py-12">
      <SEO title={t("workflows.installTitle")} description={t("workflows.installLead")} path={`/workflows/${item.slug}/install`} noIndex />
      <h1 className="text-3xl font-bold">{t("workflows.installTitle")}</h1>
      <p className="mt-3 text-muted-foreground">{t("workflows.installLead")}</p>
      {!isPending && !session?.user && (
        <p className="mt-6 text-sm">
          {t("workflows.installLogin")}{" "}
          <Link to="/login" className="text-primary hover:underline">{t("auth.login")}</Link>
        </p>
      )}
      {session?.user && (
        <p className="mt-6 text-sm text-muted-foreground">{t("workflows.installLocked")}</p>
      )}
      <ol className="mt-6 list-decimal space-y-2 pl-5 text-sm">
        <li>{t("workflows.installStep1")}</li>
        <li>{t("workflows.installStep2")}</li>
        <li>{t("workflows.installStep3")}</li>
      </ol>
    </div>
  );
}
