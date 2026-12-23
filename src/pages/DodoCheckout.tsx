/** Membership checkout page (/checkout). API key stays on the server. */
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { DodoPayments } from "dodopayments-checkout";
import { dodoConfig, DODO_PLAN_LABEL_KEYS } from "@/lib/dodo-config";
import { useSession } from "@/lib/auth-client";

const CHECKOUT_PLANS = ["monthly", "yearly"] as const;
type CheckoutPlan = (typeof CHECKOUT_PLANS)[number];
type CheckoutState = "idle" | "loading" | "ready" | "error";

function isCheckoutPlan(value: string | null): value is CheckoutPlan {
  return value === "monthly" || value === "yearly";
}

export default function DodoCheckout() {
  const { t } = useTranslation();
  const { data: session, isPending } = useSession();
  const [searchParams] = useSearchParams();
  const requested = searchParams.get("plan");
  const initialPlan: CheckoutPlan = isCheckoutPlan(requested) ? requested : "monthly";

  const [plan, setPlan] = useState<CheckoutPlan>(initialPlan);
  const [checkoutState, setCheckoutState] = useState<CheckoutState>("idle");
  const [failed, setFailed] = useState(false);

  // Dodo returns here after payment. Query params are only a return signal;
  // membership still comes from the signed webhook.
  const returnedFromPayment = Boolean(
    searchParams.get("status") ||
      searchParams.get("payment_id") ||
      searchParams.get("subscription_id"),
  );

  useEffect(() => {
    DodoPayments.Initialize({
      mode: dodoConfig.environment === "live_mode" ? "live" : "test",
      displayType: "overlay",
    });
    setCheckoutState("ready");
  }, []);

  const openCheckout = useCallback(async () => {
    setCheckoutState("loading");
    setFailed(false);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan,
          slug: searchParams.get("slug") ?? undefined,
          section: searchParams.get("section") ?? undefined,
        }),
      });

      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.checkoutUrl) {
        throw new Error(payload?.error ?? `HTTP ${response.status}`);
      }

      DodoPayments.Checkout.open({ checkoutUrl: payload.checkoutUrl });
      setCheckoutState("ready");
    } catch {
      setFailed(true);
      setCheckoutState("error");
    }
  }, [plan, searchParams]);

  return (
    <div className="container mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-2xl font-bold mb-6">{t("auth.checkoutTitle")}</h1>

      {returnedFromPayment && (
        <div className="mb-4 p-4 border rounded-lg text-sm">
          <p>{t("auth.checkoutConfirming")}</p>
          <Link to="/account" className="text-primary hover:underline">
            {t("auth.account")}
          </Link>
        </div>
      )}

      {!isPending && !session?.user && (
        <div className="mb-4 p-4 border rounded-lg text-sm">
          {t("auth.loginToCheckout")}{" "}
          <Link to="/login" className="text-primary hover:underline">{t("auth.login")}</Link>
        </div>
      )}

      {failed && (
        <div className="mb-4 p-4 bg-destructive/10 border border-destructive/30 rounded-lg text-destructive text-sm">
          {t("auth.checkoutPayFailed")}
        </div>
      )}

      <p className="mb-4 text-sm text-muted-foreground">{t("workflows.checkoutNote")}</p>

      <div className="flex flex-wrap gap-3">
        <select
          value={plan}
          onChange={(e) => setPlan(e.target.value as CheckoutPlan)}
          className="px-3 py-3 border rounded-lg text-sm bg-background"
        >
          {CHECKOUT_PLANS.map((p) => (
            <option key={p} value={p}>
              {t(DODO_PLAN_LABEL_KEYS[p])}
            </option>
          ))}
        </select>

        <button
          onClick={openCheckout}
          disabled={checkoutState === "loading" || isPending || !session?.user}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium disabled:opacity-50"
        >
          {checkoutState === "loading" ? t("auth.checkoutPaying") : t("auth.checkoutPay")}
        </button>
      </div>
    </div>
  );
}
