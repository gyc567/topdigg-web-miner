/**
 * Create membership tables/indexes if they are missing.
 * Production schema is applied out of band; this keeps preview and local APIs
 * working without a drizzle migration pipeline.
 */
import { pool } from "../db.js";

let ready: Promise<void> | null = null;

const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS invite_profile (
    user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    code TEXT NOT NULL UNIQUE,
    access_until TIMESTAMPTZ,
    granted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS invite_referral (
    invitee_user_id TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
    inviter_user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS content_unlock_user_section_slug_idx
    ON content_unlock (user_id, section, content_slug)`,
  `DROP INDEX IF EXISTS content_unlock_user_slug_idx`,
  `CREATE TABLE IF NOT EXISTS workflow_purchase (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES "user"(id) ON DELETE CASCADE,
    workflow_slug TEXT NOT NULL,
    purchased_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updates_until TIMESTAMPTZ NOT NULL,
    downloaded_at TIMESTAMPTZ,
    refunded_at TIMESTAMPTZ
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS workflow_purchase_user_slug_idx
    ON workflow_purchase (user_id, workflow_slug)`,
];

export function ensureMembershipSchema(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      for (const sql of STATEMENTS) {
        await pool.query(sql);
      }
    })().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}
