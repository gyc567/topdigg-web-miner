import { describe, it, expect } from "vitest";
import {
  tkRadarData,
  tiktokTop10BySold,
  deviantlyTop10,
  shopsTop5,
  categoryDonut,
  priceFacts,
  formatCount,
  formatUsd,
  radarFreshness,
  RADAR_BASELINE_DATE,
  formatPrice,
  buildSkillCopyText,
  buildScriptCopyText,
  barWidth,
} from "./tk-radar";

describe("tk-radar data helpers", () => {
  it("tiktokTop10BySold sorts by displayed sold desc and takes 10", () => {
    const top10 = tiktokTop10BySold(tkRadarData);
    expect(top10).toHaveLength(10);
    expect(top10.map((i) => i.sold_num)).toEqual([
      2400000, 1300000, 1100000, 893800, 838500, 633500, 621900, 569800, 565800, 464500,
    ]);
    expect(top10[0].name).toContain("Toplux Magnesium");
    // 榜单排名本身不是按销量排的：sold 第 2 是榜单第 12 名
    expect(top10[1].rank).toBe(12);
  });

  it("deviantlyTop10 is led by the medicube serum", () => {
    const top10 = deviantlyTop10(tkRadarData);
    expect(top10).toHaveLength(10);
    expect(top10[0].name).toBe("NAD+ EGF Firming Serum");
    expect(top10[0].units_28d).toBe(221062);
    expect(top10[0].units_per_day).toBeCloseTo(7895.1, 1);
  });

  it("shopsTop5 is led by medicube US Store", () => {
    const top5 = shopsTop5(tkRadarData);
    expect(top5).toHaveLength(5);
    expect(top5[0].name).toBe("medicube US Store");
    expect(top5[0].units_28d).toBe(2737208);
    expect(top5[0].est_revenue_usd).toBeCloseTo(230724736.74, 2);
  });

  it("categoryDonut: beauty is 14/20 = 70% and segments sum to 100%", () => {
    const segments = categoryDonut(tkRadarData);
    const beauty = segments.find((s) => s.niche === "beauty");
    expect(beauty?.count).toBe(14);
    expect(beauty?.pct).toBeCloseTo(70, 6);
    expect(beauty?.label).toBe("美妆");
    const total = segments.reduce((s, seg) => s + seg.pct, 0);
    expect(total).toBeCloseTo(100, 6);
    // 每段 dash 长度之和等于圆周长 2πr（r=64）
    const circumference = 2 * Math.PI * 64;
    const dashSum = segments.reduce((s, seg) => s + Number(seg.dash.split(" ")[0]), 0);
    expect(dashSum).toBeCloseTo(circumference, 1);
  });

  it("priceFacts are computed from the full TikTok list", () => {
    const facts = priceFacts(tkRadarData);
    expect(facts.minPrice).toBe(11.4);
    expect(facts.maxPrice).toBe(51.99);
    expect(facts.discountedCount).toBe(18);
    expect(facts.halfOffCount).toBe(11);
    expect(facts.minRating).toBe(4.2);
    expect(facts.maxRating).toBe(4.8);
  });

  it("number formatting", () => {
    expect(formatCount(2737208)).toBe("2,737,208");
    expect(formatUsd(230724736.74)).toBe("$230,724,737");
    expect(formatPrice(16.97)).toBe("$16.97");
    expect(formatPrice(46.5)).toBe("$46.50");
  });

  it("champions come from the JSON", () => {
    const { tiktok_by_sold, deviantly_by_daily_units, top_shop } = tkRadarData.top_sellers;
    expect(tiktok_by_sold.sold_raw).toBe("2.4M sold");
    expect(tiktok_by_sold.reviews).toBe(180046);
    expect(deviantly_by_daily_units.units_28d).toBe(221062);
    expect(top_shop.name).toBe("medicube US Store");
  });

  it("skill copy text is the full markdown", () => {
    const text = buildSkillCopyText(tkRadarData);
    expect(text.startsWith("# tk-viral-replicate")).toBe(true);
    expect(text).toContain("选品打分");
    expect(text).toContain("不编销量");
  });

  it("script copy text is the English voiceover only", () => {
    const script = tkRadarData.scripts[0];
    const text = buildScriptCopyText(script);
    expect(text).toBe(script.script_en.trim());
    expect(text).not.toContain(script.shot_notes_cn);
    expect(text).toContain("3AM");
  });

  it("barWidth clamps to 0–100", () => {
    expect(barWidth(100, 200)).toBe(50);
    expect(barWidth(300, 200)).toBe(100);
    expect(barWidth(0, 0)).toBe(0);
  });
  it("radarFreshness marks the baseline snapshot", () => {
    const f = radarFreshness(tkRadarData, new Date("2026-12-11T00:00:00Z"));
    expect(f.date).toBe(tkRadarData.date);
    expect(f.daysBehind).toBe(0);
    expect(f.isBaseline).toBe(tkRadarData.date === RADAR_BASELINE_DATE);
    expect(f.isStale).toBe(false);
  });

  it("radarFreshness counts the days behind and flags stale data", () => {
    const f = radarFreshness(tkRadarData, new Date("2026-12-14T09:00:00Z"));
    expect(f.daysBehind).toBe(3);
    expect(f.isStale).toBe(true);
  });

  it("radarFreshness treats the day after the snapshot as stale", () => {
    const f = radarFreshness(tkRadarData, new Date("2026-12-12T09:00:00Z"));
    expect(f.daysBehind).toBe(1);
    expect(f.isStale).toBe(true);
  });
});
