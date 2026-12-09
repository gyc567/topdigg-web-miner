import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  adsTxtBody,
  readAdSenseConfig,
  sanitizeAdSenseClient,
  sanitizeAdSenseSlot,
} from "./config";

const CLIENT = "ca-pub-1234567890123456";
const SLOT = "1234567890";

beforeEach(() => {
  vi.unstubAllEnvs();
});

describe("sanitizeAdSenseClient", () => {
  it("accepts a trimmed publisher id", () => {
    expect(sanitizeAdSenseClient(`  ${CLIENT}  `)).toBe(CLIENT);
  });

  it("rejects empty, short, and non-numeric ids", () => {
    expect(sanitizeAdSenseClient(undefined)).toBe("");
    expect(sanitizeAdSenseClient(null)).toBe("");
    expect(sanitizeAdSenseClient("")).toBe("");
    expect(sanitizeAdSenseClient("   ")).toBe("");
    expect(sanitizeAdSenseClient("ca-pub-123")).toBe("");
    expect(sanitizeAdSenseClient("pub-1234567890123456")).toBe("");
    expect(sanitizeAdSenseClient("ca-pub-1234567890123456x")).toBe("");
    expect(sanitizeAdSenseClient(`ca-pub-1";alert(1)//`)).toBe("");
    expect(sanitizeAdSenseClient("ca-pub-<script>")).toBe("");
  });
});

describe("sanitizeAdSenseSlot", () => {
  it("accepts a trimmed numeric slot", () => {
    expect(sanitizeAdSenseSlot(`  ${SLOT}  `)).toBe(SLOT);
  });

  it("rejects empty and non-numeric slots", () => {
    expect(sanitizeAdSenseSlot(undefined)).toBe("");
    expect(sanitizeAdSenseSlot(null)).toBe("");
    expect(sanitizeAdSenseSlot("")).toBe("");
    expect(sanitizeAdSenseSlot("12345")).toBe("");
    expect(sanitizeAdSenseSlot(`${SLOT}";onload="alert(1)`)).toBe("");
    expect(sanitizeAdSenseSlot("slot-123456")).toBe("");
  });
});

describe("readAdSenseConfig", () => {
  it("returns empty strings when env is unset", () => {
    expect(readAdSenseConfig()).toEqual({ client: "", slot: "" });
  });

  it("returns sanitized values when env is set", () => {
    vi.stubEnv("VITE_ADSENSE_CLIENT_ID", CLIENT);
    vi.stubEnv("VITE_ADSENSE_CONTENT_SLOT", SLOT);
    expect(readAdSenseConfig()).toEqual({ client: CLIENT, slot: SLOT });
  });

  it("drops invalid env values", () => {
    vi.stubEnv("VITE_ADSENSE_CLIENT_ID", "not-an-id");
    vi.stubEnv("VITE_ADSENSE_CONTENT_SLOT", "nope");
    expect(readAdSenseConfig()).toEqual({ client: "", slot: "" });
  });
});

describe("adsTxtBody", () => {
  it("writes the AdSense direct line without the ca- prefix", () => {
    expect(adsTxtBody(CLIENT)).toBe(
      "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n",
    );
  });

  it("returns null for empty or rejected ids", () => {
    expect(adsTxtBody("")).toBeNull();
    expect(adsTxtBody("ca-pub-1';drop")).toBeNull();
  });
});
