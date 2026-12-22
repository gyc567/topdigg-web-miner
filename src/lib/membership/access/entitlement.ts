/**
 * Shared gated-content access:
 *   active Dodo subscription OR invite 7-day grant OR section+slug unlock.
 */
import { and, eq } from "drizzle-orm";
import { db } from "../../db.js";
import { dodo } from "../../dodo.js";
import { contentUnlock, inviteProfile } from "../../../db/app-schema.js";
import { hasActiveInviteAccess } from "../invite/grant.js";
import { ensureMembershipSchema } from "../ensure-schema.js";
import type { GatedSection } from "../constants.js";

export type AccessUser = {
  id: string;
  dodoCustomerId?: string | null;
};

export type AccessResult =
  | { ok: true }
  | { ok: false; status: 403 | 502; error: string };

async function hasActiveSubscription(customerId: string): Promise<boolean> {
  const subs = await dodo.subscriptions.list({ customer_id: customerId });
  return (subs.items ?? []).some((s: { status?: string }) => s.status === "active");
}

export async function hasUnlock(
  userId: string,
  section: GatedSection,
  slug: string,
): Promise<boolean> {
  const rows = await db
    .select({ id: contentUnlock.id })
    .from(contentUnlock)
    .where(
      and(
        eq(contentUnlock.userId, userId),
        eq(contentUnlock.section, section),
        eq(contentUnlock.contentSlug, slug),
      ),
    )
    .limit(1);
  return rows.length > 0;
}

export async function checkGatedAccess(
  user: AccessUser,
  section: GatedSection,
  slug: string,
): Promise<AccessResult> {
  try {
    await ensureMembershipSchema();
    if (user.dodoCustomerId) {
      if (await hasActiveSubscription(user.dodoCustomerId)) return { ok: true };
    }
    const profiles = await db
      .select({ accessUntil: inviteProfile.accessUntil })
      .from(inviteProfile)
      .where(eq(inviteProfile.userId, user.id))
      .limit(1);
    if (hasActiveInviteAccess(profiles[0]?.accessUntil ?? null)) return { ok: true };
    if (await hasUnlock(user.id, section, slug)) return { ok: true };
    return { ok: false, status: 403, error: "No active subscription" };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[entitlement] access check failed:", message);
    return { ok: false, status: 502, error: "Subscription check failed" };
  }
}

/** Column catalog access: active subscription or invite grant. Per-article unlock is not enough. */
export async function checkMoneyLabColumnAccess(user: AccessUser): Promise<AccessResult> {
  try {
    await ensureMembershipSchema();
    if (user.dodoCustomerId) {
      if (await hasActiveSubscription(user.dodoCustomerId)) return { ok: true };
    }
    const profiles = await db
      .select({ accessUntil: inviteProfile.accessUntil })
      .from(inviteProfile)
      .where(eq(inviteProfile.userId, user.id))
      .limit(1);
    if (hasActiveInviteAccess(profiles[0]?.accessUntil ?? null)) return { ok: true };
    return { ok: false, status: 403, error: "No active subscription" };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[entitlement] column access check failed:", message);
    return { ok: false, status: 502, error: "Subscription check failed" };
  }
}
