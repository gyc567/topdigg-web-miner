/**
 * GET  /api/invite — current user's invite code, verified count, grant window
 * POST /api/invite — claim an invite code { code }
 */
import { auth } from "../../src/lib/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import {
  claimInvite,
  ensureInviteProfile,
  maybeGrantInviteAccess,
  verifiedInviteCount,
} from "../../src/lib/membership/invite/invite-service.js";
import { INVITE_REQUIRED } from "../../src/lib/membership/constants.js";

async function sessionUser(req: any) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers ?? {}) });
  return session?.user ?? null;
}

export default async function handler(req: any, res: any) {
  const user = await sessionUser(req);
  if (!user?.id) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  try {
    if (req.method === "GET") {
      const profile = await ensureInviteProfile(user.id);
      await maybeGrantInviteAccess(user.id);
      const fresh = await ensureInviteProfile(user.id);
      const verifiedCount = await verifiedInviteCount(user.id);
      res.status(200).json({
        code: fresh.code ?? profile.code,
        verifiedCount,
        required: INVITE_REQUIRED,
        accessUntil: fresh.accessUntil ?? profile.accessUntil,
        grantedAt: fresh.grantedAt ?? profile.grantedAt,
      });
      return;
    }

    if (req.method === "POST") {
      const raw = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body ?? {});
      const result = await claimInvite(user.id, raw?.code);
      if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.status(200).json({ claimed: true });
      return;
    }

    res.status(405).json({ error: "Method not allowed" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[api/invite]", message);
    res.status(500).json({ error: "Invite request failed" });
  }
}
