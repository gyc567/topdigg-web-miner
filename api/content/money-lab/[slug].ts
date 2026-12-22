/**
 * GET /api/content/money-lab/:slug — gated full content for Money Lab posts.
 * GET /api/content/money-lab — rewritten here as slug __catalog__.
 * Full text lives in api/_gated/ and is served only after an entitlement check.
 */
import gatedData from "../../_gated/money-lab-data.js";
import { serveGatedContent } from "../serve-gated.js";
import { MONEY_LAB_CATALOG_SLUG, serveMoneyLabCatalog } from "../_money-lab-catalog.js";

type GatedManifest = { posts: Array<Record<string, unknown> & { slug: string }> };

export default async function handler(req: any, res: any) {
  const posts = (gatedData as GatedManifest).posts ?? [];
  const slug = req.query?.slug;
  if (!slug || slug === MONEY_LAB_CATALOG_SLUG) {
    await serveMoneyLabCatalog(req, res, posts);
    return;
  }
  await serveGatedContent(req, res, "money-lab", posts);
}
