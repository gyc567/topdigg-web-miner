/** Invite 3 email-verified people to earn this many days of column access. */
export const INVITE_REQUIRED = 3;
export const INVITE_GRANT_DAYS = 7;
export const INVITE_STORAGE_KEY = "topdigg_invite";

export const GATED_SECTIONS = ["ai-daily", "money-lab"] as const;
export type GatedSection = (typeof GATED_SECTIONS)[number];

export function isGatedSection(value: unknown): value is GatedSection {
  return typeof value === "string" && (GATED_SECTIONS as readonly string[]).includes(value);
}
