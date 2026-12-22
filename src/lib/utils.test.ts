import { describe, expect, it } from "vitest";
import { formatDate } from "./utils";

describe("formatDate", () => {
  it("formats Chinese dates by default", () => {
    expect(formatDate("2026-09-01")).toMatch(/2026/);
    expect(formatDate("2026-09-01")).toMatch(/9/);
  });

  it("formats English dates for the English locale", () => {
    expect(formatDate("2026-09-01", "en")).toBe("September 1, 2026");
  });

  it("formats Japanese dates for the Japanese locale", () => {
    expect(formatDate("2026-09-01", "ja")).toMatch(/2026/);
  });
});
