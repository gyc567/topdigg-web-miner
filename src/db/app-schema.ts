/**
 * App-owned tables (Better Auth manages its own — see auth-schema.ts).
 */
import { pgTable, text, timestamp, integer, uniqueIndex } from "drizzle-orm/pg-core";
import { user } from "./auth-schema.js";

/** Content unlocked by purchase or credit redemption. */
export const contentUnlock = pgTable(
  "content_unlock",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    section: text("section").notNull(),
    contentSlug: text("content_slug").notNull(),
    source: text("source").notNull(), // 'purchase' | 'credit'
    creditsSpent: integer("credits_spent").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("content_unlock_user_section_slug_idx").on(
      table.userId,
      table.section,
      table.contentSlug,
    ),
  ],
);

/** One workflow buyout. Reading membership does not write this row. */
export const workflowPurchase = pgTable(
  "workflow_purchase",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    workflowSlug: text("workflow_slug").notNull(),
    purchasedAt: timestamp("purchased_at").defaultNow().notNull(),
    updatesUntil: timestamp("updates_until").notNull(),
    downloadedAt: timestamp("downloaded_at"),
    refundedAt: timestamp("refunded_at"),
  },
  (table) => [
    uniqueIndex("workflow_purchase_user_slug_idx").on(table.userId, table.workflowSlug),
  ],
);

/** One invite code per user, plus the 7-day grant earned from verified invitees. */
export const inviteProfile = pgTable("invite_profile", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  code: text("code").notNull().unique(),
  accessUntil: timestamp("access_until"),
  grantedAt: timestamp("granted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/** Invitee can be attributed once. verifiedAt is set after email verification. */
export const inviteReferral = pgTable("invite_referral", {
  inviteeUserId: text("invitee_user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  inviterUserId: text("inviter_user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
