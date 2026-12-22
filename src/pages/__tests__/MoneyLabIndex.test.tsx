import { render, screen, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import MoneyLabIndex from "../MoneyLabIndex";

vi.mock("@/lib/auth-client", () => ({
  useSession: () => ({ data: null }),
}));

function renderIndex() {
  return render(
    <HelmetProvider>
      <MemoryRouter>
        <MoneyLabIndex />
      </MemoryRouter>
    </HelmetProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("MoneyLabIndex", () => {
  it("shows the column teaser and hides catalog titles when the list API denies access", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 401 }));
    await i18n.changeLanguage("en");
    renderIndex();
    await waitFor(() => expect(document.querySelector("[data-paywall-locked]")).toBeTruthy());
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/Money Lab/);
    expect(screen.queryByText(/Xiaohongshu Affiliate/)).toBeNull();
    expect(screen.queryByText(/PhotoCraft/)).toBeNull();
  });

  it("renders catalog cards when the list API returns posts", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          posts: [
            {
              slug: "xiaohongshu-daihuo-2026",
              title: { en: "Xiaohongshu Affiliate: From Zero to $1500/mo" },
              description: { en: "teaser summary" },
              date: "2026-09-01",
              author: "TopDigg",
              tags: [],
              categories: [],
            },
          ],
        }),
      }),
    );
    await i18n.changeLanguage("en");
    renderIndex();
    await waitFor(() => expect(screen.getByText(/Xiaohongshu Affiliate/)).toBeTruthy());
    expect(document.querySelector("[data-money-lab-catalog]")).toBeTruthy();
  });
});
