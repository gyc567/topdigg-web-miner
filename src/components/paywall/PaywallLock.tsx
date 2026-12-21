import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { DodoPayments } from "dodopayments-checkout";
import { Button } from "@/components/ui/button";
import { ARTICLE_UNLOCK_CREDITS } from "@/config/paywall";
import { dodoConfig } from "@/lib/dodo-config";
import type { GatedSection } from "@/lib/membership/constants";

type Props = {
  section: GatedSection;
  slug: string;
  signedIn: boolean;
  onUnlocked: () => Promise<void>;
};

export function PaywallLock({ section, slug, signedIn, onUnlocked }: Props) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState<"credits" | "buy" | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!signedIn) return;
    DodoPayments.Initialize({
      mode: dodoConfig.environment === "live_mode" ? "live" : "test",
      displayType: "overlay",
    });
  }, [signedIn]);

  async function unlockWithCredits() {
    setBusy("credits");
    setError("");
    try {
      const res = await fetch("/api/credits/redeem", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, section }),
      });
      if (res.ok) {
        await onUnlocked();
        return;
      }
      const err = await res.json().catch(() => ({}));
      setError(err?.error === "Insufficient credits" ? t("paywall.insufficient") : t("paywall.redeemFailed"));
    } catch {
      setError(t("paywall.redeemFailed"));
    } finally {
      setBusy(null);
    }
  }

  async function buySingle() {
    setBusy("buy");
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: "single", slug, section }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload.checkoutUrl) throw new Error(payload?.error ?? "checkout");
      DodoPayments.Checkout.open({ checkoutUrl: payload.checkoutUrl });
    } catch {
      setError(t("paywall.buyFailed"));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div
      data-paywall-locked
      className="paywall my-8 rounded-2xl border border-[hsl(33_78%_72%)] bg-card p-8 text-center shadow-sm"
    >
      <p className="text-muted-foreground mb-4">{t("paywall.teaser")}</p>
      {signedIn ? (
        <div className="flex flex-col items-center gap-3">
          <Button onClick={unlockWithCredits} disabled={busy !== null}>
            {busy === "credits" ? "…" : t("paywall.unlock", { cost: ARTICLE_UNLOCK_CREDITS })}
          </Button>
          <Button variant="outline" onClick={buySingle} disabled={busy !== null}>
            {busy === "buy" ? "…" : t("paywall.buySingle")}
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <p className="text-xs text-muted-foreground">{t("paywall.orSubscribe")}</p>
          <Link to="/checkout">
            <Button variant="outline">{t("paywall.subscribe")}</Button>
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
