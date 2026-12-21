import { describe, expect, it } from "vitest";
import { siteConfig } from "@/config/site";
import { CONTENT_NAV_HREFS, splitSiteNav } from "@/config/site-nav";

describe("splitSiteNav", () => {
  it("keeps content columns in header order", () => {
    const { content } = splitSiteNav(siteConfig.nav.main, siteConfig.nav.mySites);
    expect(content.map((item) => item.href)).toEqual([...CONTENT_NAV_HREFS]);
  });

  it("moves tools and external sites into more", () => {
    const { tools } = splitSiteNav(siteConfig.nav.main, siteConfig.nav.mySites);
    expect(tools.map((item) => item.href)).toEqual([
      "/external-links",
      "/aura-workbench",
      "https://www.kgrcalculator.com/",
      "https://www.githot.xyz/",
    ]);
  });

  it("keeps a readable gap in the Twitter column label", () => {
    const twitter = siteConfig.nav.main.find((item) => item.href === "/twitter");
    expect(twitter?.label["zh-Hans"]).toBe("Twitter 分析");
    expect(twitter?.label["zh-Hant"]).toBe("Twitter 分析");
    expect(twitter?.label.ja).toBe("Twitter 分析");
  });

  it("does not drop or duplicate nav items", () => {
    const { content, tools } = splitSiteNav(
      siteConfig.nav.main,
      siteConfig.nav.mySites,
    );
    const all = [...content, ...tools].map((item) => item.href).sort();
    const expected = [
      ...siteConfig.nav.main,
      ...siteConfig.nav.mySites,
    ]
      .map((item) => item.href)
      .sort();
    expect(all).toEqual(expected);
  });
});
