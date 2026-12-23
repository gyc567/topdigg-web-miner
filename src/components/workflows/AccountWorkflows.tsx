import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export type AccountWorkflow = {
  id: string;
  workflowSlug: string;
  updatesUntil: string;
  refundedAt: string | null;
};

export function AccountWorkflows({ items }: { items: AccountWorkflow[] }) {
  const { t } = useTranslation();
  const active = items.filter((item) => !item.refundedAt);
  return (
    <div className="mb-8 rounded-lg border p-4" data-account-workflows>
      <div className="mb-2 text-sm text-muted-foreground">{t("workflows.accountTitle")}</div>
      {active.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("workflows.accountEmpty")}</p>
      ) : (
        <ul className="space-y-2 text-sm">
          {active.map((item) => (
            <li key={item.id}>
              <Link to={`/workflows/${item.workflowSlug}/install`} className="text-primary hover:underline">
                {item.workflowSlug}
              </Link>
              <span className="ml-2 text-xs text-muted-foreground">
                {t("workflows.updatesUntil", { date: new Date(item.updatesUntil).toLocaleDateString() })}
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-xs text-muted-foreground">{t("workflows.membershipSeparate")}</p>
    </div>
  );
}
