import { formatCount, formatPrice, formatUsd, type TkRadarData } from "@/lib/tk-radar";

/**
 * 双冠军卡片 + 店铺横条 + “看增量”提示。
 * 数字全部来自 JSON：TikTok 榜 sold 是页面显示计数（周期未说明），Deviantly 是 28 天增量。
 */
export function ChampionCards({ data }: { data: TkRadarData }) {
  const { tiktok_by_sold, deviantly_by_daily_units, top_shop } = data.top_sellers;
  const toplux28d = data.overlap.find((o) => o.tiktok_rank === 1);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-t-4 border-t-green-600 bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-green-700 dark:text-green-400">
            TikTok 榜第 1 · 榜单显示销量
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
                {formatCount(tiktok_by_sold.reviews)} 条评价
              </span>
            )}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            榜单显示销量，页面未说明是 30 天销量还是累计销量。
            {toplux28d && (
              <>28 天真实增量 {formatCount(toplux28d.units_28d)} 件（日均 {formatCount(Math.round(toplux28d.units_per_day))} 件），排 28 天榜第 {toplux28d.deviantly_rank} 名。</>
            )}
          </p>
        </article>

        <article className="rounded-xl border border-t-4 border-t-orange-500 bg-card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-orange-600 dark:text-orange-400">
            Deviantly 28 天日均第 1
          </p>
          <h3 className="mt-2 text-lg font-bold leading-snug">medicube NAD+ EGF Firming Serum</h3>
          <p className="text-sm text-muted-foreground">{deviantly_by_daily_units.shop}</p>
          <p className="mt-3 text-4xl font-extrabold tabular-nums">
            {formatCount(Math.round(deviantly_by_daily_units.units_per_day))} <span className="text-xl">件/天</span>
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <span className="rounded-full bg-muted px-2.5 py-0.5 tabular-nums">
              28 天 {formatCount(deviantly_by_daily_units.units_28d)} 件
            </span>
            <span className="rounded-full bg-muted px-2.5 py-0.5">★ {deviantly_by_daily_units.rating}</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            28 天窗口 {data.sources.deviantly_window.start} 至 {data.sources.deviantly_window.end}，销量为该窗口内公开 sold 计数器的增量。
          </p>
        </article>
      </div>

      <div className="rounded-xl bg-slate-900 p-5 text-white dark:bg-slate-800">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-300">28 天店铺第 1</p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <span className="text-xl font-bold">{top_shop.name}</span>
          <span className="tabular-nums"><strong className="text-2xl">{formatCount(top_shop.units_28d)}</strong> 件 / 28 天</span>
          <span className="tabular-nums">预估收入 <strong>{formatUsd(top_shop.est_revenue_usd)}</strong>（估算值）</span>
          <span className="tabular-nums">{top_shop.tracked_products} 个在售跟踪商品</span>
        </div>
      </div>

      <p className="rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm dark:border-orange-900 dark:bg-orange-950">
        选品别只看页面显示的 sold，要看最近增量：Toplux 累计 {tiktok_by_sold.sold_raw}，但 28 天日均只有约{" "}
        {toplux28d ? formatCount(Math.round(toplux28d.units_per_day)) : "—"} 件；真正的日销冠军是 medicube 精华（日均{" "}
        {formatCount(Math.round(deviantly_by_daily_units.units_per_day))} 件）。
      </p>
    </div>
  );
}
