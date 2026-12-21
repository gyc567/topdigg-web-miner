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
