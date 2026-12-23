import { useTranslation } from "react-i18next";
import { workflowPurchaseGate } from "@/lib/workflows/purchase-gate";

export function PurchaseClosed() {
  const { t } = useTranslation();
  const gate = workflowPurchaseGate();
  return (
    <div className="rounded-lg border p-4 text-sm" data-workflow-purchase="closed">
      <p className="font-medium">{t("workflows.purchaseClosed")}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
        {gate.reasons.map((reason) => (
          <li key={reason}>{t(`workflows.block.${reason}`)}</li>
        ))}
      </ul>
      <button
        type="button"
        disabled
        className="mt-4 rounded-lg bg-primary px-4 py-2 text-primary-foreground opacity-50"
      >
        {t("workflows.buyDisabled")}
      </button>
    </div>
  );
}
