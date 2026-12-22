/**
 * GET /api/content/money-lab — gated Money Lab catalog metadata.
 * Full text stays on GET /api/content/money-lab/:slug.
 */
import gatedData from "../../_gated/money-lab-data.js";
import { serveMoneyLabCatalog } from "../serve-money-lab-catalog.js";

type GatedManifest = { posts: Array<Record<string, unknown> & { slug: string }> };

export default async function handler(req: any, res: any) {
  await serveMoneyLabCatalog(req, res, (gatedData as GatedManifest).posts ?? []);
}
