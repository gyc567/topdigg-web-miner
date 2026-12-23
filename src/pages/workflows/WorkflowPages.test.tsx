import { render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import WorkflowIndex from "./WorkflowIndex";
import WorkflowPost from "./WorkflowPost";
import WorkflowInstall from "./WorkflowInstall";

vi.mock("@/lib/auth-client", () => ({
  useSession: () => ({ data: null, isPending: false }),
}));

function renderAt(path: string) {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/workflows" element={<WorkflowIndex />} />
          <Route path="/workflows/:slug" element={<WorkflowPost />} />
          <Route path="/workflows/:slug/install" element={<WorkflowInstall />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>,
  );
}

describe("workflow pages", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  it("shows the empty shelf, list prices, and a disabled purchase", async () => {
    renderAt("/workflows");
    expect(await screen.findByRole("heading", { name: "Workflows" })).toBeTruthy();
    expect(screen.getByText(/\$29 or ¥199/)).toBeTruthy();
    expect(screen.getByText(/No workflow is listed yet/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Purchase unavailable" })).toHaveProperty("disabled", true);
    expect(screen.queryByRole("button", { name: /Alipay|WeChat/i })).toBeNull();
    expect(document.body.textContent).not.toContain("$19");
    expect(document.body.textContent).not.toContain("$145");
  });

  it("does not sell the unaccepted alien-commerce candidate", async () => {
    renderAt("/workflows/alien-commerce");
    expect(await screen.findByRole("heading", { name: "Workflow not listed" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Purchase unavailable" })).toBeNull();
  });

  it("keeps install instructions behind a missing listing", async () => {
    renderAt("/workflows/alien-commerce/install");
    expect(await screen.findByRole("heading", { name: "Workflow not listed" })).toBeTruthy();
  });

  it("renders the Chinese shelf copy", async () => {
    await i18n.changeLanguage("zh-Hans");
    renderAt("/workflows");
    expect(await screen.findByRole("heading", { name: "工作流" })).toBeTruthy();
    expect(screen.getByText(/工作流购买目前关闭/)).toBeTruthy();
  });
});
