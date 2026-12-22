import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { MoneyLabColumnLock } from "./MoneyLabColumnLock";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe("MoneyLabColumnLock", () => {
  it("asks anonymous readers to sign in and hides article unlock actions", () => {
    render(
      <MemoryRouter>
        <MoneyLabColumnLock signedIn={false} />
      </MemoryRouter>,
    );
    expect(screen.getByText("paywall.columnTeaser")).toBeTruthy();
    expect(screen.getByText("paywall.login")).toBeTruthy();
    expect(screen.queryByText("paywall.unlock")).toBeNull();
    expect(document.querySelector("[data-paywall-locked]")).toBeTruthy();
  });

  it("offers subscribe when signed in without catalog access", () => {
    render(
      <MemoryRouter>
        <MoneyLabColumnLock signedIn />
      </MemoryRouter>,
    );
    expect(screen.getByText("paywall.subscribe")).toBeTruthy();
    expect(screen.queryByText("paywall.buySingle")).toBeNull();
  });
});
