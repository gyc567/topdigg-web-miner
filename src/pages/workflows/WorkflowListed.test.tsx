import { render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "@/i18n";

const sessionState = vi.hoisted(() => ({
  data: null as { user: { id: string } } | null,
  isPending: false,
}));

vi.mock("@/lib/auth-client", () => ({
  useSession: () => sessionState,
}));

vi.mock("@/lib/workflows/catalog", async () => {
  const actual = await vi.importActual<typeof import("@/lib/workflows/catalog")>("@/lib/workflows/catalog");
  const item = { slug: "sample-video", accepted: true, output: "video" as const, tools: ["LibTV"] };
  return {
    ...actual,
    listedWorkflows: () => [item],
    listedWorkflow: (slug: string) => (slug === "sample-video" ? item : undefined),
  };
});

import WorkflowIndex from "./WorkflowIndex";
import WorkflowPost from "./WorkflowPost";
import WorkflowInstall from "./WorkflowInstall";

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

describe("listed workflow pages", () => {
  beforeEach(async () => {
    sessionState.data = null;
    await i18n.changeLanguage("en");
  });

  it("renders a listed workflow preview and keeps purchase closed", async () => {
    renderAt("/workflows/sample-video");
    expect(await screen.findByRole("heading", { name: "workflows.items.sample-video.name" })).toBeTruthy();
    expect(screen.getByText(/Required tools: LibTV/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Purchase unavailable" })).toHaveProperty("disabled", true);
  });

  it("asks a signed-out visitor to sign in before install", async () => {
    renderAt("/workflows/sample-video/install");
    expect(await screen.findByText(/Sign in to see install access/)).toBeTruthy();
  });

  it("tells a signed-in visitor the pack is not published", async () => {
    sessionState.data = { user: { id: "user_1" } };
    renderAt("/workflows/sample-video/install");
    expect(await screen.findByText(/does not have a published pack/)).toBeTruthy();
  });

  it("lists an accepted workflow on the shelf", async () => {
    renderAt("/workflows");
    expect(await screen.findByRole("link", { name: "workflows.items.sample-video.name" })).toBeTruthy();
  });
});
