import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import App from "@/App";
import i18n from "@/i18n";

vi.mock("@/components/layout/Layout", () => ({
  default: ({ children }: React.PropsWithChildren) => <main>{children}</main>,
}));
vi.mock("@/components/Analytics", () => ({ Analytics: () => null }));
vi.mock("@/components/ui/sonner", () => ({ Toaster: () => null }));

const blog = vi.hoisted(() => {
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  return { pending, release, requested: vi.fn() };
});
vi.mock("../BlogIndex", async importOriginal => {
  blog.requested();
  await blog.pending;
  return importOriginal();
});

const subset = () => document.head.querySelector<HTMLLinkElement>('link[href*="&text="]');
const canonical = () => document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

async function back() {
  await act(async () => {
    const popped = new Promise(resolve => window.addEventListener("popstate", resolve, { once: true }));
    window.history.back();
    await popped;
  });
}

it("keeps the active home head after Back cancels a pending Blog import", async () => {
  window.history.replaceState(null, "", "/?lang=zh-Hans");
  await i18n.changeLanguage("zh-Hans");
  render(<App />);
  await screen.findByRole("link", { name: i18n.t("home.blogCta") });
  await act(async () => { await i18n.changeLanguage("en"); });
  await waitFor(() => expect(document.documentElement.lang).toBe("en"));
  const homeFont = subset()!.href;
  const visitBlog = () => fireEvent.click(screen.getByRole("link", { name: i18n.t("home.blogCta") }));

  visitBlog();
  await waitFor(() => expect(blog.requested).toHaveBeenCalled());
  expect(location.pathname).toBe("/blog");
  // Helmet batches writes into the next frame; don't read the old head by accident.
  await new Promise(requestAnimationFrame);
  await back();
  expect(location.pathname).toBe("/");
  await waitFor(() => {
    expect(document.documentElement.lang).toBe("en");
    expect(canonical()?.href).toBe("https://www.topdigg.com/");
    expect(subset()?.href).toBe(homeFont);
  });

  blog.release();
  visitBlog();
  await waitFor(() => expect(canonical()?.href).toBe("https://www.topdigg.com/blog"));
  expect(subset()).toBeNull();
  await back();
  await waitFor(() => expect(subset()?.href).toBe(homeFont));
  expect(document.documentElement.lang).toBe("en");
  expect(canonical()?.href).toBe("https://www.topdigg.com/");
});
