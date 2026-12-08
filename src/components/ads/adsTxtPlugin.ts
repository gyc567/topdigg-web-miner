import type { Plugin } from "vite";
import { adsTxtBody } from "./config";

/**
 * Emits dist/ads.txt during production build when the publisher id is valid.
 * An empty or rejected id emits nothing — no placeholder file, no fake ca-pub.
 */
export function adsenseAdsTxtPlugin(clientId: string): Plugin {
  return {
    name: "adsense-ads-txt",
    apply: "build",
    generateBundle() {
      const body = adsTxtBody(clientId);
      if (!body) return;
      this.emitFile({ type: "asset", fileName: "ads.txt", source: body });
    },
  };
}
