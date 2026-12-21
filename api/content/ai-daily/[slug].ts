/**
 * GET /api/content/ai-daily/:slug — gated full content for AI Daily reports.
 * Full text lives in api/_gated/ and is served only after an entitlement check.
 */
import gatedData from "../../_gated/ai-daily-data.js";
import { serveGatedContent } from "../serve-gated.js";

type GatedManifest = { reports: Array<Record<string, unknown> & { slug: string }> };

export default async function handler(req: any, res: any) {
  await serveGatedContent(
    req,
    res,
    "ai-daily",
    ((gatedData as GatedManifest).reports ?? []),
  );
}
