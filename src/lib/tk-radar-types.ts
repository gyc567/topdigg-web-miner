/**
 * TK 爆款雷达 — 数据类型（与 src/lib/tk-radar.json 的结构对应）。
 * 单独成文件是为了让 tk-radar.ts 保持在 200 行以内（STEERING.md 文件大小限制）。
 */
export interface TkRadarTiktokItem {
  rank: number;
  name: string;
  shop: string | null;
  rating: number;
  sold_raw: string;
  sold_num: number;
  price_usd: number;
  discount_pct: number | null;
  flash_sale: boolean;
}

export interface TkRadarDeviantlyItem {
  rank: number;
  name: string;
  shop: string;
  niche: string;
  units_28d: number;
  units_per_day: number;
  price_usd: number;
  est_revenue_usd: number | null;
  rating: number;
}

export interface TkRadarShop {
  rank: number;
  name: string;
  units_28d: number;
  est_revenue_usd: number;
  tracked_products: number;
}

export interface TkRadarScript {
  product: string;
  angle: string;
  duration_sec: number;
  script_en: string;
  shot_notes_cn: string;
}

export interface TkRadarData {
  date: string;
  title: string;
  market: string;
  sources: {
    tiktok_ranking_url: string;
    deviantly_url: string;
    deviantly_window: { start: string; end: string; days: number };
    deviantly_data_to: string;
  };
  caveats: string[];
  top_sellers: {
    tiktok_by_sold: {
      name: string;
      shop: string;
      sold_raw: string;
      price_usd: number;
      discount_pct: number;
      rating: number;
      reviews?: number;
    };
    deviantly_by_daily_units: {
      name: string;
      shop: string;
      units_28d: number;
      units_per_day: number;
      rating: number;
    };
    top_shop: TkRadarShop;
  };
  tiktok_top10: TkRadarTiktokItem[];
  tiktok_full: TkRadarTiktokItem[];
  deviantly_top10: TkRadarDeviantlyItem[];
  deviantly_products_top20: TkRadarDeviantlyItem[];
  category_mix_top20: { niche: string; count: number }[];
  shops_top5: TkRadarShop[];
  overlap: {
    name: string;
    tiktok_rank: number;
    tiktok_sold_raw: string;
    deviantly_rank: number;
    units_28d: number;
    units_per_day: number;
  }[];
  reasons: string[];
  reasons_note: string;
  copyable_angles: { title: string; desc: string }[];
  lessons: string[];
  replicate_skill_md: string;
  scripts: TkRadarScript[];
}
