import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { PhraseText } from "./PhraseText";

describe("PhraseText", () => {
  it("keeps the Chinese word 数据 inside one nowrap span", () => {
    const { container } = render(
      <PhraseText text="用内容与数据，系统性挖掘 Web 流量的商业机会" locale="zh-Hans" />,
    );
    const words = Array.from(container.querySelectorAll(".whitespace-nowrap")).map(
      (node) => node.textContent,
    );
    expect(words.some((word) => word?.includes("数据"))).toBe(true);
    expect(words).not.toContain("数");
    expect(words).not.toContain("据");
    expect(container.textContent).toBe("用内容与数据，系统性挖掘 Web 流量的商业机会");
  });

  it("keeps spaces between English words", () => {
    const text = "Leverage content and data to systematically find web traffic opportunities";
    const { container } = render(<PhraseText text={text} locale="en" />);
    expect(container.textContent).toBe(text);
  });
});
