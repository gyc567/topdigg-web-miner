/**
 * GET /api/content/money-lab/:slug — gated full content for Money Lab posts.
 * Full text lives in api/_gated/ and is served only after an entitlement check.
 */
import gatedData from "../../_gated/money-lab-data.js";
import { serveGatedContent } from "../serve-gated.js";

type GatedManifest = { posts: Array<Record<string, unknown> & { slug: string }> };

export default async function handler(req: any, res: any) {
  await serveGatedContent(
    req,
    res,
    "money-lab",
    ((gatedData as GatedManifest).posts ?? []),
  );
}
