import { and, eq, isNotNull, sql } from "drizzle-orm";
import { db } from "../../db.js";
import { user } from "../../../db/auth-schema.js";
import { inviteProfile, inviteReferral } from "../../../db/app-schema.js";
import { ensureMembershipSchema } from "../ensure-schema.js";
import { generateInviteCode, normalizeInviteCode } from "./invite-code.js";
import { inviteAccessUntil, shouldGrantInviteAccess } from "./grant.js";

export async function ensureInviteProfile(userId: string) {
  await ensureMembershipSchema();
  const existing = await db
    .select()
    .from(inviteProfile)
    .where(eq(inviteProfile.userId, userId))
    .limit(1);
  if (existing[0]) return existing[0];

  for (let i = 0; i < 5; i++) {
    const code = generateInviteCode();
    try {
      const inserted = await db
        .insert(inviteProfile)
        .values({ userId, code })
        .onConflictDoNothing()
        .returning();
      if (inserted[0]) return inserted[0];
      const again = await db
        .select()
        .from(inviteProfile)
        .where(eq(inviteProfile.userId, userId))
        .limit(1);
      if (again[0]) return again[0];
    } catch {
      // unique code collision — retry
    }
  }
  throw new Error("Could not allocate invite code");
}

export async function verifiedInviteCount(inviterUserId: string): Promise<number> {
  const rows = await db
    .select({ n: sql<number>`count(*)` })
    .from(inviteReferral)
    .where(
      and(eq(inviteReferral.inviterUserId, inviterUserId), isNotNull(inviteReferral.verifiedAt)),
    );
  return Number(rows[0]?.n ?? 0);
}

export async function maybeGrantInviteAccess(inviterUserId: string): Promise<void> {
  const profile = await ensureInviteProfile(inviterUserId);
  const count = await verifiedInviteCount(inviterUserId);
  if (!shouldGrantInviteAccess(count, Boolean(profile.grantedAt))) return;
  const until = inviteAccessUntil();
  await db
    .update(inviteProfile)
    .set({ accessUntil: until, grantedAt: new Date() })
    .where(eq(inviteProfile.userId, inviterUserId));
}

export async function claimInvite(inviteeUserId: string, rawCode: unknown) {
  const code = normalizeInviteCode(rawCode);
  if (!code) return { ok: false as const, status: 400, error: "Invalid invite code" };

  await ensureMembershipSchema();
  const inviter = await db
    .select({ userId: inviteProfile.userId })
    .from(inviteProfile)
    .where(eq(inviteProfile.code, code))
    .limit(1);
  if (!inviter[0]) return { ok: false as const, status: 404, error: "Unknown invite code" };
  if (inviter[0].userId === inviteeUserId) {
    return { ok: false as const, status: 400, error: "Cannot invite yourself" };
  }

  const existing = await db
    .select()
    .from(inviteReferral)
    .where(eq(inviteReferral.inviteeUserId, inviteeUserId))
    .limit(1);
  if (existing[0] && existing[0].inviterUserId !== inviter[0].userId) {
    return { ok: false as const, status: 409, error: "Invite already claimed" };
  }

  const invitee = await db
    .select({ emailVerified: user.emailVerified })
    .from(user)
    .where(eq(user.id, inviteeUserId))
    .limit(1);
  const verified = Boolean(invitee[0]?.emailVerified);

  if (!existing[0]) {
    await db.insert(inviteReferral).values({
      inviteeUserId,
      inviterUserId: inviter[0].userId,
      verifiedAt: verified ? new Date() : null,
    });
  } else if (verified && !existing[0].verifiedAt) {
    await db
      .update(inviteReferral)
      .set({ verifiedAt: new Date() })
      .where(eq(inviteReferral.inviteeUserId, inviteeUserId));
  }

  if (verified) await maybeGrantInviteAccess(inviter[0].userId);
  return { ok: true as const, status: 200 };
}

export async function markInviteeVerified(inviteeUserId: string): Promise<void> {
  await ensureMembershipSchema();
  const rows = await db
    .select()
    .from(inviteReferral)
    .where(eq(inviteReferral.inviteeUserId, inviteeUserId))
    .limit(1);
  if (!rows[0] || rows[0].verifiedAt) return;
  await db
    .update(inviteReferral)
    .set({ verifiedAt: new Date() })
    .where(eq(inviteReferral.inviteeUserId, inviteeUserId));
  await maybeGrantInviteAccess(rows[0].inviterUserId);
}
