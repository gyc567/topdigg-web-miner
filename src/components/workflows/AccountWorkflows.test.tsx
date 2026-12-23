import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import i18n from "@/i18n";
import { AccountWorkflows } from "./AccountWorkflows";

describe("AccountWorkflows", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("shows an empty state and hides refunded purchases", () => {
    render(
      <MemoryRouter>
        <AccountWorkflows
          items={[
            { id: "1", workflowSlug: "gone", updatesUntil: "2027-01-01", refundedAt: "2026-12-24" },
          ]}
        />
      </MemoryRouter>,
    );
    expect(screen.getByText("No workflow purchase on this account.")).toBeTruthy();
    expect(screen.queryByText("gone")).toBeNull();
  });

  it("links an active purchase to install instructions", () => {
    render(
      <MemoryRouter>
        <AccountWorkflows
          items={[{ id: "2", workflowSlug: "sample-video", updatesUntil: "2027-12-23", refundedAt: null }]}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "sample-video" }).getAttribute("href")).toBe(
      "/workflows/sample-video/install",
    );
  });
});
