import { INVITE_GRANT_DAYS, INVITE_REQUIRED } from "../constants.js";

/** First time the inviter reaches 3 verified invitees, and only if never granted. */
export function shouldGrantInviteAccess(
  verifiedCount: number,
  alreadyGranted: boolean,
): boolean {
  return !alreadyGranted && verifiedCount >= INVITE_REQUIRED;
}

export function inviteAccessUntil(from: Date = new Date()): Date {
  return new Date(from.getTime() + INVITE_GRANT_DAYS * 24 * 60 * 60 * 1000);
}

export function hasActiveInviteAccess(
  accessUntil: Date | string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!accessUntil) return false;
  const until = accessUntil instanceof Date ? accessUntil : new Date(accessUntil);
  return until.getTime() > now.getTime();
}
