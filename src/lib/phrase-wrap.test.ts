import { describe, expect, it } from "vitest";
import { splitIntoPhrases } from "@/lib/phrase-wrap";

describe("splitIntoPhrases", () => {
  it("keeps the Chinese word 数据 together", () => {
    const phrases = splitIntoPhrases("用内容与数据，系统性挖掘 Web 流量的商业机会", "zh-Hans");
    expect(phrases.join("")).toBe("用内容与数据，系统性挖掘 Web 流量的商业机会");
    expect(phrases.some((phrase) => phrase.includes("数据"))).toBe(true);
    expect(phrases).not.toContain("数");
    expect(phrases).not.toContain("据");
  });

  it("keeps 系统性 together", () => {
    const phrases = splitIntoPhrases("用内容与数据，系统性挖掘 Web 流量的商业机会", "zh-Hans");
    expect(phrases.some((phrase) => phrase.includes("系统性"))).toBe(true);
    expect(phrases).not.toContain("性");
  });

  it("does not leave a Chinese title as single characters", () => {
    const phrases = splitIntoPhrases("推特图文起号·30天行动手册", "zh-Hans");
    expect(phrases.join("")).toBe("推特图文起号·30天行动手册");
    expect(phrases.filter((phrase) => /^[\u3400-\u9fff]$/.test(phrase))).toEqual([]);
  });

  it("keeps spaces in English titles", () => {
    const text = "Leverage content and data to systematically find web traffic opportunities";
    const phrases = splitIntoPhrases(text, "en");
    expect(phrases.join("")).toBe(text);
    expect(phrases.join("")).toContain("content and data");
  });

  it("keeps Latin product names intact", () => {
    const phrases = splitIntoPhrases("系统性挖掘 Web 流量的商业机会", "zh-Hans");
    expect(phrases.some((phrase) => phrase.includes("Web"))).toBe(true);
  });

  it("returns an empty list for empty text", () => {
    expect(splitIntoPhrases("")).toEqual([]);
  });
});
