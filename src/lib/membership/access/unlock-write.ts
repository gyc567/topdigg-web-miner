import { randomUUID } from "node:crypto";
import { db } from "../../db.js";
import { contentUnlock } from "../../../db/app-schema.js";
import { ensureMembershipSchema } from "../ensure-schema.js";
import type { SingleUnlock } from "./single-unlock.js";

/** Idempotent insert of a paid single-article unlock. */
export async function writePurchaseUnlock(unlock: SingleUnlock): Promise<void> {
  await ensureMembershipSchema();
  await db
    .insert(contentUnlock)
    .values({
      id: randomUUID(),
      userId: unlock.userId,
      section: unlock.section,
      contentSlug: unlock.slug,
      source: "purchase",
      creditsSpent: 0,
    })
    .onConflictDoNothing();
}
