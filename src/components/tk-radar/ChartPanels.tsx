import { useTranslation } from "react-i18next";
import { BarChart } from "./BarChart";
import { CategoryDonut } from "./CategoryDonut";
import {
  categoryDonut,
  deviantlyTop10,
  formatCount,
  formatPrice,
  formatUsd,
  priceFacts,
  shopsTop5,
  tiktokTop10BySold,
  type TkRadarData,
} from "@/lib/tk-radar";

function shortOverlapName(name: string): string {
  return name.replace(/^\[[^\]]+\]\s*/, "").split(/\s+/).slice(0, 3).join(" ");
}

/** Four chart panels: TikTok / Deviantly / mix + shops. Numbers from JSON. */
export function ChartPanels({ data }: { data: TkRadarData }) {
  const { t } = useTranslation("tkRadar");
  const days = data.sources.deviantly_window.days;
  const window = data.sources.deviantly_window;
  const tiktok = tiktokTop10BySold(data);
  const deviantly = deviantlyTop10(data);
  const shops = shopsTop5(data);
  const donut = categoryDonut(data).map((seg) => ({
    ...seg,
    label: t(`niches.${seg.niche}`, { defaultValue: seg.label }),
  }));
  const facts = priceFacts(data);

  return (
    <div className="grid min-w-0 gap-4 md:grid-cols-2">
      <section className="min-w-0 rounded-xl border bg-card p-5">
        <h3 className="text-lg font-bold">{t("charts.tiktokTitle")}</h3>
        <p className="mb-4 text-xs text-muted-foreground">{t("charts.tiktokSub")}</p>
        <BarChart
          barClassName="bg-green-600"
          items={tiktok.map((i) => ({
            name: i.name,
            sub: i.shop ?? undefined,
            value: i.sold_num,
            valueLabel: i.sold_raw,
          }))}
        />
      </section>

      <section className="min-w-0 rounded-xl border bg-card p-5">
        <h3 className="text-lg font-bold">{t("charts.deviantlyTitle", { days })}</h3>
        <p className="mb-4 text-xs text-muted-foreground">
          {t("charts.deviantlySub", { start: window.start, end: window.end })}
        </p>
        <BarChart
          barClassName="bg-orange-500"
          items={deviantly.map((i) => ({
            name: i.name,
            sub: i.shop,
            value: i.units_28d,
            valueLabel: t("charts.units", { count: formatCount(i.units_28d) }),
          }))}
        />
      </section>

      <section className="min-w-0 rounded-xl border bg-card p-5">
        <h3 className="text-lg font-bold">{t("charts.mixTitle")}</h3>
        <p className="mb-4 text-xs text-muted-foreground">{t("charts.mixSub", { days })}</p>
        <CategoryDonut segments={donut} />
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
          <div className="rounded-lg bg-muted/60 p-2">
            <div className="font-bold tabular-nums">
              {formatPrice(facts.minPrice)}–{formatPrice(facts.maxPrice)}
            </div>
            <div className="text-xs text-muted-foreground">{t("charts.priceBand")}</div>
          </div>
          <div className="rounded-lg bg-muted/60 p-2">
            <div className="font-bold tabular-nums">
              {facts.halfOffCount}/{facts.discountedCount} ≥50%
            </div>
            <div className="text-xs text-muted-foreground">{t("charts.halfOff")}</div>
          </div>
          <div className="rounded-lg bg-muted/60 p-2">
            <div className="font-bold tabular-nums">
              {facts.minRating.toFixed(1)}–{facts.maxRating.toFixed(1)}
            </div>
            <div className="text-xs text-muted-foreground">{t("charts.ratingRange")}</div>
          </div>
        </div>
      </section>

      <section className="min-w-0 rounded-xl border bg-card p-5">
        <h3 className="text-lg font-bold">{t("charts.shopsTitle", { days })}</h3>
        <p className="mb-4 text-xs text-muted-foreground">{t("charts.shopsSub")}</p>
        <BarChart
          barClassName="bg-blue-600"
          items={shops.map((s) => ({
            name: s.name,
            sub: t("charts.estRevenueLine", {
              revenue: formatUsd(s.est_revenue_usd),
              count: s.tracked_products,
            }),
            value: s.units_28d,
            valueLabel: t("charts.units", { count: formatCount(s.units_28d) }),
          }))}
        />
        <div className="mt-4 rounded-lg bg-muted/60 p-3 text-sm">
          <p className="font-semibold">{t("charts.overlapTitle", { count: data.overlap.length })}</p>
          <ul className="mt-1 space-y-1 text-muted-foreground">
            {data.overlap.map((o) => (
              <li key={o.name}>
                {t("charts.overlapItem", {
                  name: shortOverlapName(o.name),
                  tiktok: o.tiktok_rank,
                  deviantly: o.deviantly_rank,
                  days,
                })}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
