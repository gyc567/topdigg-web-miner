/**
 * Google AdSense id parsing.
 *
 * IDs are interpolated into a script URL and into ads.txt. Only the
 * shapes AdSense actually issues are accepted; anything else is treated
 * as unset so a bad env value cannot inject markup.
 */

/** ca-pub- plus 10–20 digits (AdSense publisher ids are 16 digits). */
const CLIENT_RE = /^ca-pub-\d{10,20}$/;
/** Numeric ad-unit slot from the AdSense dashboard. */
const SLOT_RE = /^\d{6,20}$/;

/** Google's public ads.txt certification authority id. Not a secret. */
export const GOOGLE_ADS_TXT_CERT = "f08c47fec0942fa0";

export function sanitizeAdSenseClient(raw: string | undefined | null): string {
  const value = (raw ?? "").trim();
  return CLIENT_RE.test(value) ? value : "";
}

export function sanitizeAdSenseSlot(raw: string | undefined | null): string {
  const value = (raw ?? "").trim();
  return SLOT_RE.test(value) ? value : "";
}

export function readAdSenseConfig(): { client: string; slot: string } {
  return {
    client: sanitizeAdSenseClient(import.meta.env.VITE_ADSENSE_CLIENT_ID),
    slot: sanitizeAdSenseSlot(import.meta.env.VITE_ADSENSE_CONTENT_SLOT),
  };
}

/**
 * ads.txt body for a publisher id, or null when the id is empty/invalid.
 * AdSense expects `pub-…` here, without the `ca-` prefix.
 */
export function adsTxtBody(client: string): string | null {
  const safe = sanitizeAdSenseClient(client);
  if (!safe) return null;
  const publisher = safe.slice("ca-".length);
  return `google.com, ${publisher}, DIRECT, ${GOOGLE_ADS_TXT_CERT}\n`;
}
