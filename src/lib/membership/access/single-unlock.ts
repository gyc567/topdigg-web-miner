import { isGatedSection, type GatedSection } from "../constants.js";

export type SingleUnlock = {
  userId: string;
  section: GatedSection;
  slug: string;
};

/** Pull the unlock target from a verified payment.succeeded payload. */
export function singleUnlockFromPayment(event: {
  type?: string;
  data?: {
    metadata?: Record<string, unknown> | null;
  };
}): SingleUnlock | null {
  if (event?.type !== "payment.succeeded") return null;
  const metadata = event.data?.metadata ?? {};
  if (metadata.plan !== "single") return null;
  const userId = metadata.user_id;
  const slug = metadata.slug;
  const section = metadata.section;
  if (typeof userId !== "string" || !userId) return null;
  if (typeof slug !== "string" || !slug) return null;
  if (!isGatedSection(section)) return null;
  return { userId, section, slug };
}
