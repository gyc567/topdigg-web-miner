/**
 * Shared GET handler for gated article bodies.
 * 401 anonymous · 403 no access · 404 unknown slug · 200 post JSON
 */
import { auth } from "../../src/lib/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { checkGatedAccess } from "../../src/lib/membership/access/entitlement.js";
import type { GatedSection } from "../../src/lib/membership/constants.js";

type GatedPost = Record<string, unknown> & { slug: string };

export async function serveGatedContent(
  req: any,
  res: any,
  section: GatedSection,
  posts: GatedPost[],
) {
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const slug = req.query?.slug;
  if (typeof slug !== "string" || !slug) {
    res.status(400).json({ error: "Missing slug" });
    return;
  }

  const post = posts.find((item) => item.slug === slug);
  if (!post) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers ?? {}) });
  if (!session?.user) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const access = await checkGatedAccess(
    {
      id: session.user.id,
      dodoCustomerId: (session.user as { dodoCustomerId?: string | null }).dodoCustomerId,
    },
    section,
    slug,
  );
  if (!access.ok) {
    res.status(access.status).json({ error: access.error });
    return;
  }

  res.status(200).json(post);
}
