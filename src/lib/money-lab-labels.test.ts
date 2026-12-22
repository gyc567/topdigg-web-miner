import { describe, expect, it } from "vitest";
import {
  canonicalCategory,
  localizeCategory,
  localizeDifficulty,
  localizeTag,
  localizeTimeRequired,
} from "@/lib/money-lab-labels";

describe("money lab labels", () => {
  it("maps English categories onto the Chinese filter ids", () => {
    expect(canonicalCategory("Skill Monetization")).toBe("skill");
    expect(canonicalCategory("技能变现")).toBe("skill");
    expect(localizeCategory("Skill Monetization", "zh-Hans")).toBe("技能变现");
    expect(localizeCategory("Payment Tools", "zh-Hans")).toBe("支付工具");
  });

  it("shows difficulty in Chinese", () => {
    expect(localizeDifficulty("Easy", "zh-Hans")).toBe("简单");
    expect(localizeDifficulty("Intermediate", "zh-Hans")).toBe("中等");
    expect(localizeDifficulty("Hard", "zh-Hant")).toBe("困難");
  });

  it("translates descriptive tags and keeps brand names", () => {
    expect(localizeTag("Content Creation", "zh-Hans")).toBe("内容创作");
    expect(localizeTag("registration guide", "zh-Hans")).toBe("注册教程");
    expect(localizeTag("PayPal", "zh-Hans")).toBe("PayPal");
    expect(localizeTag("小红书", "en")).toBe("Xiaohongshu");
    expect(localizeTag("PPT设计", "en")).toBe("PPT design");
    expect(localizeTag("Paddle", "zh-Hans")).toBe("Paddle");
  });

  it("localizes English time-required strings", () => {
    expect(localizeTimeRequired("15-30 minutes", "zh-Hans")).toBe("15-30 分钟");
    expect(localizeTimeRequired("约3-7天", "en")).toBe("About 3-7 days");
  });

  it("keeps English labels on the English locale", () => {
    expect(localizeCategory("技能变现", "en")).toBe("Skill Monetization");
    expect(localizeDifficulty("简单", "en")).toBe("Easy");
  });
});
