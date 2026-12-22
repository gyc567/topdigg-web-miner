import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { AIDailyPostHeader } from "./AIDailyPostHeader";

describe("AIDailyPostHeader", () => {
  it("puts the title before the QR code and uses the real QR size", () => {
    render(
      <AIDailyPostHeader
        date="2026-12-21"
        locale="zh-Hans"
        title="Hub Labs 发布模型"
        description="公开摘要"
        tags={["AI Daily"]}
        source={{ aggregator: "AI HOT", originalName: "瑞哥观势" }}
        aggregatorLabel="聚合来源"
        originalHint="扫码关注公众号获取原文"
        originalCaption="原文出处：瑞哥观势"
        indexTitle="AI日报"
      />,
    );

    const heading = screen.getByRole("heading", { level: 1 });
    const qr = screen.getByAltText("扫码关注公众号获取原文");
    expect(heading.compareDocumentPosition(qr) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(qr).toHaveAttribute("width", "430");
    expect(qr).toHaveAttribute("height", "430");
  });
});
