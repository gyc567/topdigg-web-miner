/**
 * AdUnit — env-gated AdSense unit
 *   empty env → no DOM, no script
 *   stub publisher + slot → loader script + ins
 *   rejected ids never reach the script URL or attributes
 */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import "@/i18n";
import { AdUnit } from "./AdUnit";

const CLIENT = "ca-pub-1234567890123456";
const SLOT = "1234567890";
const SCRIPT_ID = "topdigg-adsense-loader";

function stubAds(client = CLIENT, slot = SLOT) {
  vi.stubEnv("VITE_ADSENSE_CLIENT_ID", client);
  vi.stubEnv("VITE_ADSENSE_CONTENT_SLOT", slot);
}

function scriptEl(): HTMLScriptElement | null {
  return document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
}

beforeEach(() => {
  vi.unstubAllEnvs();
  document.head.innerHTML = "";
  document.body.innerHTML = "";
  delete (window as { adsbygoogle?: unknown }).adsbygoogle;
});

describe("AdUnit — empty vs configured", () => {
  it("renders nothing and loads no script when env is empty", () => {
    const { container } = render(<AdUnit />);
    expect(container).toBeEmptyDOMElement();
    expect(scriptEl()).toBeNull();
    expect(document.querySelector("ins")).toBeNull();
  });

  it("renders nothing when only one id is set", () => {
    stubAds(CLIENT, "");
    const clientOnly = render(<AdUnit />);
    expect(clientOnly.container).toBeEmptyDOMElement();

    vi.stubEnv("VITE_ADSENSE_CLIENT_ID", "");
    vi.stubEnv("VITE_ADSENSE_CONTENT_SLOT", SLOT);
    const slotOnly = render(<AdUnit />);
    expect(slotOnly.container).toBeEmptyDOMElement();
    expect(scriptEl()).toBeNull();
  });

  it("loads the script and unit for a stub publisher id", () => {
    stubAds();
    const { container } = render(<AdUnit />);
    const ins = container.querySelector("ins.adsbygoogle");
    expect(ins).toHaveAttribute("data-ad-client", CLIENT);
    expect(ins).toHaveAttribute("data-ad-slot", SLOT);
    expect(ins).toHaveAttribute("data-ad-format", "auto");
    expect(ins).toHaveAttribute("data-full-width-responsive", "true");
    expect(ins).toHaveStyle({ display: "block", minHeight: "250px" });

    const script = scriptEl();
    expect(script).not.toBeNull();
    expect(script?.async).toBe(true);
    expect(script?.crossOrigin).toBe("anonymous");
    expect(script?.src).toBe(
      `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`,
    );
    expect((window as { adsbygoogle?: unknown[] }).adsbygoogle).toHaveLength(1);
  });

  it("uses a slot prop instead of the env slot", () => {
    stubAds();
    const { container } = render(<AdUnit slot="99887766" />);
    expect(container.querySelector("ins")).toHaveAttribute("data-ad-slot", "99887766");
  });

  it("renders nothing when the slot prop fails validation", () => {
    stubAds();
    const { container } = render(<AdUnit slot={'99887766";alert(1)'} />);
    expect(container).toBeEmptyDOMElement();
    expect(scriptEl()).toBeNull();
  });

  it("shares one loader across two units", () => {
    stubAds();
    render(
      <>
        <AdUnit />
        <AdUnit slot="99887766" />
      </>,
    );
    expect(document.querySelectorAll(`#${SCRIPT_ID}`)).toHaveLength(1);
    expect((window as { adsbygoogle?: unknown[] }).adsbygoogle).toHaveLength(2);
  });
});

describe("AdUnit — security", () => {
  it("does not interpolate a quote-bearing publisher id", () => {
    stubAds(`ca-pub-1";alert(1)//`, SLOT);
    const { container } = render(<AdUnit />);
    expect(container).toBeEmptyDOMElement();
    expect(scriptEl()).toBeNull();
    expect(document.documentElement.innerHTML).not.toContain("alert(1)");
  });

  it("does not interpolate a quote-bearing slot", () => {
    stubAds(CLIENT, `${SLOT}";onload="alert(1)`);
    const { container } = render(<AdUnit />);
    expect(container).toBeEmptyDOMElement();
    expect(document.querySelector("ins")).toBeNull();
    expect(document.documentElement.innerHTML).not.toContain("onload");
  });

});

describe("AdUnit — fill errors", () => {
  it("does not crash when adsbygoogle.push throws", () => {
    stubAds();
    const queue: unknown[] = [];
    queue.push = () => {
      throw new Error("already filled");
    };
    (window as { adsbygoogle?: unknown[] }).adsbygoogle = queue;
    expect(() => render(<AdUnit />)).not.toThrow();
    expect(scriptEl()).not.toBeNull();
  });
});
