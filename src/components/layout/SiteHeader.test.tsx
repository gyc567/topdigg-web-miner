import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { SiteHeader } from "./SiteHeader";

const sessionState = vi.hoisted(() => ({
  data: null as { user: { id: string } } | null,
  isPending: false,
}));
const signOut = vi.hoisted(() => vi.fn(() => Promise.resolve()));

vi.mock("@/lib/auth-client", () => ({
  useSession: () => sessionState,
  authClient: { signOut },
}));

function renderHeader(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <SiteHeader />
      <Routes>
        <Route path="/" element={<div>home</div>} />
        <Route path="/blog" element={<div>blog page</div>} />
        <Route path="/account" element={<div>account page</div>} />
        <Route path="/external-links" element={<div>links page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("SiteHeader", () => {
  beforeEach(async () => {
    sessionState.data = null;
    sessionState.isPending = false;
    signOut.mockClear();
    await i18n.changeLanguage("en");
  });

  it("closes the mobile menu after navigating to Blog", async () => {
    const user = userEvent.setup();
    renderHeader();
    const menu = screen.getByRole("button", { name: "Open menu" });
    await user.click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "true");
    const blogLinks = screen.getAllByRole("link", { name: "Blog" });
    await user.click(blogLinks[blogLinks.length - 1]);
    expect(await screen.findByText("blog page")).toBeInTheDocument();
    expect(menu).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("link", { name: "External Links" })).not.toBeInTheDocument();
  });

  it("closes the mobile menu from a tool link and the brand link", async () => {
    const user = userEvent.setup();
    renderHeader();
    const menu = screen.getByRole("button", { name: "Open menu" });
    await user.click(menu);
    await user.click(screen.getByRole("link", { name: "External Links" }));
    expect(await screen.findByText("links page")).toBeInTheDocument();
    expect(menu).toHaveAttribute("aria-expanded", "false");
    await user.click(menu);
    await user.click(screen.getByRole("link", { name: "TopDigg" }));
    expect(menu).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps content nav labels on one line", async () => {
    await i18n.changeLanguage("vi");
    renderHeader();
    const labels = screen.getAllByRole("link", { name: "Phòng thí nghiệm tiền" });
    expect(labels.length).toBeGreaterThan(0);
    for (const link of labels) {
      expect(link.className).toContain("whitespace-nowrap");
    }
    expect(screen.getAllByRole("link", { name: "Đăng nhập" })[0].className).toContain("whitespace-nowrap");
  });

  it("shows a pending auth placeholder, then account actions", async () => {
    sessionState.isPending = true;
    const { rerender } = renderHeader();
    expect(screen.queryByRole("link", { name: "Sign in" })).not.toBeInTheDocument();
    sessionState.isPending = false;
    sessionState.data = { user: { id: "u1" } };
    rerender(
      <MemoryRouter>
        <SiteHeader />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole("link", { name: "Account" }).length).toBeGreaterThan(0);
    const user = userEvent.setup();
    await user.click(screen.getAllByRole("button", { name: "Sign out" })[0]);
    expect(signOut).toHaveBeenCalled();
  });

  it("opens the more menu with internal and external tools", async () => {
    const user = userEvent.setup();
    renderHeader("/external-links");
    await user.click(screen.getByRole("button", { name: "More" }));
    expect(screen.getByRole("link", { name: "KGR Calculator" })).toHaveAttribute("href", "https://www.kgrcalculator.com/");
    expect(screen.getByRole("link", { name: "External Links" })).toBeInTheDocument();
  });
});
