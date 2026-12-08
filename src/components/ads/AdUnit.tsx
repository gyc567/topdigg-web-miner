/**
 * In-article Google AdSense unit.
 *
 * Renders nothing unless both the publisher id and a slot id validate.
 * The adsbygoogle.js loader is inserted from an effect (client-only) and
 * only while a unit is mounted, so checkout / login / privacy stay ad-free.
 *
 * Setup: docs/adsense-setup.md
 */
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { readAdSenseConfig, sanitizeAdSenseSlot } from "./config";

const SCRIPT_ID = "topdigg-adsense-loader";

type AdsWindow = Window & { adsbygoogle?: unknown[] };

function ensureAdSenseScript(client: string): void {
  if (document.getElementById(SCRIPT_ID)) return;
  const script = document.createElement("script");
  script.id = SCRIPT_ID;
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src =
    "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
    encodeURIComponent(client);
  document.head.appendChild(script);
}

function requestAdSenseFill(): void {
  const w = window as AdsWindow;
  w.adsbygoogle = w.adsbygoogle || [];
  w.adsbygoogle.push({});
}

type AdUnitProps = {
  /** Overrides VITE_ADSENSE_CONTENT_SLOT. Invalid values render nothing. */
  slot?: string;
};

export function AdUnit({ slot: slotProp }: AdUnitProps = {}) {
  const { t } = useTranslation();
  const insRef = useRef<HTMLModElement>(null);
  const { client, slot: envSlot } = readAdSenseConfig();
  const slot = slotProp === undefined ? envSlot : sanitizeAdSenseSlot(slotProp);

  useEffect(() => {
    const ins = insRef.current;
    if (!client || !slot || !ins || ins.dataset.adsensePushed === "1") return;
    ins.dataset.adsensePushed = "1";
    ensureAdSenseScript(client);
    try {
      requestAdSenseFill();
    } catch {
      // AdSense throws if this element was already requested.
    }
  }, [client, slot]);

  if (!client || !slot) return null;

  const label = t("ads.label");

  return (
    <aside aria-label={label} data-testid="adsense-unit" className="my-8">
      <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <ins
        ref={insRef}
        className="adsbygoogle"
        style={{ display: "block", minHeight: 250 }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
