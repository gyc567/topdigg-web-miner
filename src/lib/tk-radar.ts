/**
 * TK 爆款雷达 — 数据类型与纯函数。
 *
 * 数据来源：src/lib/tk-radar.json（每天由 cron 重新生成后覆盖）。
 * 页面只读这份 JSON，不硬编码数字；所有派生（排序、占比、价格事实）都在这里算。
 * 每日更新只需替换 JSON 文件并重新部署，不用改组件代码。
 */
import radarData from "./tk-radar.json";
import type {
  TkRadarData,
  TkRadarDeviantlyItem,
  TkRadarScript,
  TkRadarShop,
  TkRadarTiktokItem,
} from "./tk-radar-types";

export type {
  TkRadarData,
  TkRadarDeviantlyItem,
  TkRadarScript,
  TkRadarShop,
  TkRadarTiktokItem,
} from "./tk-radar-types";

export const tkRadarData = radarData as unknown as TkRadarData;

/** 2400000 → "2,400,000" */
export function formatCount(n: number): string {
  return n.toLocaleString("en-US");
}

/** 230724736.74 → "$230,724,737"（收入为估算值，取整展示） */
export function formatUsd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

/** 16.97 → "$16.97" */
export function formatPrice(n: number): string {
  return `$${n.toFixed(2)}`;
}

/** TikTok 榜 Top 10：按榜单显示销量（sold_num）降序取前 10。注意榜单排名本身不是按销量排的。 */
export function tiktokTop10BySold(data: TkRadarData): TkRadarTiktokItem[] {
  return [...data.tiktok_full].sort((a, b) => b.sold_num - a.sold_num).slice(0, 10);
}

/** Deviantly 28 天 Top 10：按 28 天件数降序。 */
export function deviantlyTop10(data: TkRadarData): TkRadarDeviantlyItem[] {
  return [...data.deviantly_top10].sort((a, b) => b.units_28d - a.units_28d);
}

/** 店铺 Top 5：按 28 天件数降序。 */
export function shopsTop5(data: TkRadarData): TkRadarShop[] {
  return [...data.shops_top5].sort((a, b) => b.units_28d - a.units_28d);
}

export const NICHE_LABELS: Record<string, string> = {
  beauty: "美妆",
  womenswear: "女装",
  food: "食品",
  electronics: "电子",
  health: "健康",
  toys: "玩具",
};

const DONUT_COLORS = ["#0e7a4d", "#1971c2", "#e8590c", "#7048e8", "#f59f00", "#12b86a"];

export interface DonutSegment {
  niche: string;
  label: string;
  count: number;
  pct: number;
  color: string;
  dash: string;
  offset: number;
}

/** 环形图分段：r=64 的圆，周长 2πr；每段的 dasharray/offset 由占比算出。 */
export function categoryDonut(data: TkRadarData): DonutSegment[] {
  const total = data.category_mix_top20.reduce((s, c) => s + c.count, 0);
  const circumference = 2 * Math.PI * 64;
  let acc = 0;
  return data.category_mix_top20.map((c, i) => {
    const pct = total === 0 ? 0 : (c.count / total) * 100;
    const len = (pct / 100) * circumference;
    const seg: DonutSegment = {
      niche: c.niche,
      label: NICHE_LABELS[c.niche] ?? c.niche,
      count: c.count,
      pct,
      color: DONUT_COLORS[i % DONUT_COLORS.length],
      dash: `${len.toFixed(2)} ${(circumference - len).toFixed(2)}`,
      offset: -acc,
    };
    acc += len;
    return seg;
  });
}

export interface PriceFacts {
  minPrice: number;
  maxPrice: number;
  discountedCount: number;
  halfOffCount: number;
  minRating: number;
  maxRating: number;
}

/** 价格与折扣事实：从 TikTok 榜全量算出，不写死。 */
export function priceFacts(data: TkRadarData): PriceFacts {
  const items = data.tiktok_full;
  const prices = items.map((i) => i.price_usd);
  const discounted = items.filter((i) => i.discount_pct !== null);
  const ratings = items.map((i) => i.rating);
  return {
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
    discountedCount: discounted.length,
    halfOffCount: discounted.filter((i) => (i.discount_pct ?? 0) >= 50).length,
    minRating: Math.min(...ratings),
    maxRating: Math.max(...ratings),
  };
}

/** Skill 复制：全文 Markdown。 */
export function buildSkillCopyText(data: TkRadarData): string {
  return data.replicate_skill_md.trim();
}

/** 脚本复制：只复制英文口播（中文拍摄提示只展示、不进剪贴板）。 */
export function buildScriptCopyText(script: TkRadarScript): string {
  return script.script_en.trim();
}

/** 横条宽度：相对最大值百分比（0–100）。 */
export function barWidth(value: number, max: number): number {
  if (max <= 0) return 0;
  return Math.max(0, Math.min(100, (value / max) * 100));
}
