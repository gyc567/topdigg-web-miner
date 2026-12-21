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
  it("snapshot is newer than the day-one baseline", () => {
    expect(tkRadarData.date > RADAR_BASELINE_DATE).toBe(true);
    expect(tkRadarData.tiktok_full.length).toBeGreaterThan(0);
    expect(tkRadarData.deviantly_top10.length).toBe(10);
    expect(tkRadarData.shops_top5.length).toBe(5);
  });

  it("tiktokTop10BySold sorts by displayed sold desc and takes 10", () => {
    const top10 = tiktokTop10BySold(tkRadarData);
    expect(top10).toHaveLength(10);
    for (let i = 1; i < top10.length; i++) {
      expect(top10[i - 1].sold_num).toBeGreaterThanOrEqual(top10[i].sold_num);
    }
    expect(top10[0].name).toContain("Toplux Magnesium");
  });

  it("deviantlyTop10 is led by the window daily champion", () => {
    const top10 = deviantlyTop10(tkRadarData);
    expect(top10).toHaveLength(10);
    expect(top10[0].name).toBe(tkRadarData.top_sellers.deviantly_by_daily_units.name);
    expect(top10[0].units_28d).toBe(tkRadarData.top_sellers.deviantly_by_daily_units.units_28d);
  });

  it("shopsTop5 is led by medicube US Store", () => {
    const top5 = shopsTop5(tkRadarData);
    expect(top5).toHaveLength(5);
    expect(top5[0].name).toBe("medicube US Store");
    expect(top5[0].units_28d).toBe(tkRadarData.top_sellers.top_shop.units_28d);
  });

  it("categoryDonut segments sum to 100%", () => {
    const segments = categoryDonut(tkRadarData);
    const beauty = segments.find((s) => s.niche === "beauty");
    expect(beauty?.count).toBeGreaterThan(0);
    expect(beauty?.label).toBe("Beauty");
    const total = segments.reduce((s, seg) => s + seg.pct, 0);
    expect(total).toBeCloseTo(100, 6);
    const circumference = 2 * Math.PI * 64;
    const dashSum = segments.reduce((s, seg) => s + Number(seg.dash.split(" ")[0]), 0);
    expect(dashSum).toBeCloseTo(circumference, 1);
  });

  it("priceFacts are computed from the full TikTok list", () => {
    const facts = priceFacts(tkRadarData);
    expect(facts.minPrice).toBeLessThan(facts.maxPrice);
    expect(facts.discountedCount).toBeGreaterThan(0);
    expect(facts.minRating).toBeLessThanOrEqual(facts.maxRating);
  });

  it("number formatting", () => {
    expect(formatCount(2737208)).toBe("2,737,208");
    expect(formatUsd(230724736.74)).toBe("$230,724,737");
    expect(formatPrice(16.97)).toBe("$16.97");
    expect(formatPrice(46.5)).toBe("$46.50");
  });

  it("champions come from the JSON", () => {
    const { tiktok_by_sold, deviantly_by_daily_units, top_shop } = tkRadarData.top_sellers;
    expect(tiktok_by_sold.sold_raw).toMatch(/sold/);
    expect(deviantly_by_daily_units.units_28d).toBeGreaterThan(0);
    expect(top_shop.name).toBe("medicube US Store");
  });

  it("skill copy text is the full markdown", () => {
    const text = buildSkillCopyText(tkRadarData);
    expect(text.startsWith("# tk-viral-replicate")).toBe(true);
    expect(text.length).toBeGreaterThan(100);
  });

  it("script copy text is the English voiceover only", () => {
    const script = tkRadarData.scripts[0];
    const text = buildScriptCopyText(script);
    expect(text).toBe(script.script_en.trim());
    expect(text).not.toContain(script.shot_notes_cn);
  });

  it("barWidth clamps to 0–100", () => {
    expect(barWidth(100, 200)).toBe(50);
    expect(barWidth(300, 200)).toBe(100);
    expect(barWidth(0, 0)).toBe(0);
  });

  it("radarFreshness marks the baseline snapshot", () => {
    const f = radarFreshness(
      { ...tkRadarData, date: RADAR_BASELINE_DATE },
      new Date(`${RADAR_BASELINE_DATE}T00:00:00Z`),
    );
    expect(f.isBaseline).toBe(true);
    expect(f.isStale).toBe(false);
  });

  it("radarFreshness counts the days behind and flags stale data", () => {
    const f = radarFreshness(tkRadarData, new Date("2026-12-21T09:00:00Z"));
    expect(f.daysBehind).toBeGreaterThanOrEqual(1);
    expect(f.isStale).toBe(true);
  });
});
