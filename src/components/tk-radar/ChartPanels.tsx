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

/** 两榜重合商品的短名：去掉 [品牌] 前缀后取前 3 个词。 */
function shortOverlapName(name: string): string {
  return name.replace(/^\[[^\]]+\]\s*/, "").split(/\s+/).slice(0, 3).join(" ");
}

/**
 * 4 张图：TikTok Top 10 / Deviantly 28 天 Top 10 / 品类环形图 + 价格事实 / 店铺 Top 5 + 两榜重合。
 * 全部数字由 JSON 派生。
 */
export function ChartPanels({ data }: { data: TkRadarData }) {
  const tiktok = tiktokTop10BySold(data);
  const deviantly = deviantlyTop10(data);
  const shops = shopsTop5(data);
  const donut = categoryDonut(data);
  const facts = priceFacts(data);
  const window = data.sources.deviantly_window;
  return (
    <div className="grid min-w-0 gap-4 md:grid-cols-2">
      <section className="min-w-0 rounded-xl border bg-card p-5">
        <h3 className="text-lg font-bold">TikTok 榜 Top 10</h3>
        <p className="mb-4 text-xs text-muted-foreground">按榜单显示销量排序 · 销量为页面显示计数，周期未说明</p>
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
        <h3 className="text-lg font-bold">Deviantly 28 天 Top 10</h3>
        <p className="mb-4 text-xs text-muted-foreground">
          按 28 天件数排序 · 窗口 {window.start} 至 {window.end}
        </p>
        <BarChart
          barClassName="bg-orange-500"
          items={deviantly.map((i) => ({
            name: i.name,
            sub: i.shop,
            value: i.units_28d,
            valueLabel: `${formatCount(i.units_28d)} 件`,
          }))}
        />
      </section>

      <section className="min-w-0 rounded-xl border bg-card p-5">
        <h3 className="text-lg font-bold">品类分布（Top 20）</h3>
        <p className="mb-4 text-xs text-muted-foreground">Deviantly 28 天商品 Top 20 的品类构成</p>
        <CategoryDonut segments={donut} />
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
          <div className="rounded-lg bg-muted/60 p-2">
            <div className="font-bold tabular-nums">
              {formatPrice(facts.minPrice)}–{formatPrice(facts.maxPrice)}
            </div>
            <div className="text-xs text-muted-foreground">价格带</div>
          </div>
          <div className="rounded-lg bg-muted/60 p-2">
            <div className="font-bold tabular-nums">
              {facts.halfOffCount}/{facts.discountedCount} ≥5 折
            </div>
            <div className="text-xs text-muted-foreground">有折扣款中半价以上</div>
          </div>
          <div className="rounded-lg bg-muted/60 p-2">
            <div className="font-bold tabular-nums">
              {facts.minRating.toFixed(1)}–{facts.maxRating.toFixed(1)}
            </div>
            <div className="text-xs text-muted-foreground">评分区间</div>
          </div>
        </div>
      </section>

      <section className="min-w-0 rounded-xl border bg-card p-5">
        <h3 className="text-lg font-bold">店铺 Top 5（28 天）</h3>
        <p className="mb-4 text-xs text-muted-foreground">按 28 天件数排序 · 收入为销量 × 标价的估算值</p>
        <BarChart
          barClassName="bg-blue-600"
          items={shops.map((s) => ({
            name: s.name,
            sub: `预估收入 ${formatUsd(s.est_revenue_usd)} · ${s.tracked_products} 个商品`,
            value: s.units_28d,
            valueLabel: `${formatCount(s.units_28d)} 件`,
          }))}
        />
        <div className="mt-4 rounded-lg bg-muted/60 p-3 text-sm">
          <p className="font-semibold">两榜重合只有 {data.overlap.length} 个</p>
          <ul className="mt-1 space-y-1 text-muted-foreground">
            {data.overlap.map((o) => (
              <li key={o.name}>
                {shortOverlapName(o.name)}：TikTok 第 {o.tiktok_rank} 名 ↔ Deviantly 28 天第 {o.deviantly_rank} 名
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
