import { useTranslation } from "react-i18next";
import { formatCount, formatPrice, formatUsd, type TkRadarData } from "@/lib/tk-radar";

/** Dual champion cards + shop strip + “watch lift” tip. Numbers come from JSON. */
export function ChampionCards({ data }: { data: TkRadarData }) {
  const { t } = useTranslation("tkRadar");
  const { tiktok_by_sold, deviantly_by_daily_units, top_shop } = data.top_sellers;
  const days = data.sources.deviantly_window.days;
  const toplux28d = data.overlap.find((o) => o.tiktok_rank === 1);
  const dvDaily = Math.round(deviantly_by_daily_units.units_per_day);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-t-4 border-t-green-600 bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-green-700 dark:text-green-400">
            {t("champion.tiktokBadge")}
          </p>
          <h3 className="mt-2 text-lg font-bold leading-snug">Toplux Magnesium Complex</h3>
          <p className="text-sm text-muted-foreground">{tiktok_by_sold.shop}</p>
          <p className="mt-3 text-4xl font-extrabold tabular-nums">{tiktok_by_sold.sold_raw}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-muted px-2.5 py-0.5">{formatPrice(tiktok_by_sold.price_usd)}</span>
            <span className="rounded-full bg-muted px-2.5 py-0.5">-{tiktok_by_sold.discount_pct}%</span>
            <span className="rounded-full bg-muted px-2.5 py-0.5">★ {tiktok_by_sold.rating}</span>
            {tiktok_by_sold.reviews !== undefined && (
              <span className="rounded-full bg-muted px-2.5 py-0.5 tabular-nums">
                {t("champion.reviews", { count: formatCount(tiktok_by_sold.reviews) })}
              </span>
            )}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {t("champion.tiktokCaveat")}
            {toplux28d &&
              t("champion.tiktokWindow", {
                days,
                units: formatCount(toplux28d.units_28d),
                daily: formatCount(Math.round(toplux28d.units_per_day)),
                rank: toplux28d.deviantly_rank,
              })}
          </p>
        </article>

        <article className="rounded-xl border border-t-4 border-t-orange-500 bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-orange-600 dark:text-orange-400">
            {t("champion.deviantlyBadge", { days })}
          </p>
          <h3 className="mt-2 text-lg font-bold leading-snug">
            {deviantly_by_daily_units.name.split(" ").slice(0, 5).join(" ")}
          </h3>
          <p className="text-sm text-muted-foreground">{deviantly_by_daily_units.shop}</p>
          <p className="mt-3 text-4xl font-extrabold tabular-nums">
            {formatCount(dvDaily)} <span className="text-xl">{t("champion.perDay")}</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-muted px-2.5 py-0.5 tabular-nums">
              {t("champion.windowUnits", {
                days,
                units: formatCount(deviantly_by_daily_units.units_28d),
              })}
            </span>
            <span className="rounded-full bg-muted px-2.5 py-0.5">★ {deviantly_by_daily_units.rating}</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            {t("champion.deviantlyCaveat", {
              days,
              start: data.sources.deviantly_window.start,
              end: data.sources.deviantly_window.end,
            })}
          </p>
        </article>
      </div>

      <div className="rounded-xl bg-slate-900 p-5 text-white dark:bg-slate-800">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">
          {t("champion.shopBadge", { days })}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <span className="text-xl font-bold">{top_shop.name}</span>
          <span className="tabular-nums">
            <strong className="text-2xl">{formatCount(top_shop.units_28d)}</strong>{" "}
            {t("champion.shopUnits", { days })}
          </span>
          <span className="tabular-nums">
            {t("champion.estRevenue")} <strong>{formatUsd(top_shop.est_revenue_usd)}</strong>
          </span>
          <span className="tabular-nums">
            {t("champion.tracked", { count: top_shop.tracked_products })}
          </span>
        </div>
      </div>

      <p className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm dark:border-orange-900 dark:bg-orange-950">
        {t("champion.tip", {
          sold: tiktok_by_sold.sold_raw,
          daily: toplux28d ? formatCount(Math.round(toplux28d.units_per_day)) : "—",
          dvName: deviantly_by_daily_units.name.split(" ").slice(0, 3).join(" "),
          dvDaily: formatCount(dvDaily),
        })}
      </p>
    </div>
  );
}
