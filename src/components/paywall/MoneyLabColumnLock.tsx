import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

type Props = {
  signedIn: boolean;
};

export function MoneyLabColumnLock({ signedIn }: Props) {
  const { t } = useTranslation();

  return (
    <div
      data-paywall-locked
      className="paywall my-8 rounded-2xl border border-[hsl(33_78%_72%)] bg-card p-8 text-center shadow-sm"
    >
      <p className="text-muted-foreground mb-4">{t("paywall.columnTeaser")}</p>
      {signedIn ? (
        <div className="flex flex-col items-center gap-3">
          <Link to="/checkout">
            <Button>{t("paywall.subscribe")}</Button>
          </Link>
          <p className="text-xs text-muted-foreground max-w-md">{t("paywall.inviteHint")}</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/login">
              <Button variant="outline">{t("paywall.login")}</Button>
            </Link>
            <Link to="/checkout">
              <Button>{t("paywall.subscribe")}</Button>
            </Link>
          </div>
          <p className="text-xs text-muted-foreground max-w-md">{t("paywall.inviteHint")}</p>
        </div>
      )}
    </div>
  );
}
