/**
 * GET /api/content/money-lab — gated catalog metadata (no bodies).
 * Underscore prefix keeps this helper off Vercel's serverless function count.
 * 401 anonymous · 403 no column access · 200 { posts }
 */
import { auth } from "../../src/lib/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { checkMoneyLabColumnAccess } from "../../src/lib/membership/access/entitlement.js";

type CatalogPost = Record<string, unknown> & { slug: string; content?: unknown };

export const MONEY_LAB_CATALOG_SLUG = "__catalog__";

export async function serveMoneyLabCatalog(req: any, res: any, posts: CatalogPost[]) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers ?? {}) });
  if (!session?.user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const access = await checkMoneyLabColumnAccess({
    id: session.user.id,
    dodoCustomerId: (session.user as { dodoCustomerId?: string | null }).dodoCustomerId,
  });
  if (!access.ok) {
    res.status(access.status).json({ error: access.error });
    return;
  }

  res.status(200).json({
    posts: posts.map(({ content: _content, ...meta }) => meta),
  });
}
