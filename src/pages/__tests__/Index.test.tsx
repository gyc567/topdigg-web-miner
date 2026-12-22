import { render, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthorBio } from "@/components/AuthorBio";
import i18n from "@/i18n";
import { aiProductsDataSource } from "@/lib/ai-products-data";
import { blogDataSource } from "@/lib/blog-data";
import { supportedLocales } from "@/lib/locale";
import Index from "../Index";

const subsetLink = () =>
  document.head.querySelector<HTMLLinkElement>('link[rel="stylesheet"][href*="fonts.googleapis.com"]');

function renderHome() {
  return render(
    <HelmetProvider>
      <MemoryRouter>
        <Index />
        <AuthorBio />
      </MemoryRouter>
    </HelmetProvider>,
  );
}

afterEach(() => vi.restoreAllMocks());

describe("homepage display font", () => {
  it.each(supportedLocales)("requests only the public heading and wordmark characters for %s", async locale => {
    await i18n.changeLanguage(locale);
    const { container, unmount } = renderHome();
    await waitFor(() => expect(subsetLink()).not.toBeNull());
    const url = new URL(subsetLink()!.href);
    expect(url.searchParams.get("family")).toBe(locale === "ja" ? "Noto Serif JP" : "ZCOOL XiaoWei");
    expect(url.searchParams.get("display")).toBe("swap");
    const headings = Array.from(container.querySelectorAll("h1,h2,h3"), el => el.textContent).join("");
    expect(url.searchParams.get("text")).toBe([...new Set("TopDigg" + headings)].sort().join(""));
    unmount();
    await waitFor(() => expect(subsetLink()).toBeNull());
  });

  it("encodes punctuation and whole Unicode characters, even with no products", async () => {
    await i18n.changeLanguage("en");
    const [post] = blogDataSource.getPosts();
    vi.spyOn(blogDataSource, "getPosts").mockReturnValue([
      { ...post, title: { ...post.title, en: "A&?# +🚀" } },
    ]);
    vi.spyOn(aiProductsDataSource, "getPosts").mockReturnValue([]);
    renderHome();
    await waitFor(() => expect(subsetLink()).not.toBeNull());
    const { searchParams } = new URL(subsetLink()!.href);
    for (const char of "A&?# +🚀") expect(searchParams.get("text")).toContain(char);
  });
});
