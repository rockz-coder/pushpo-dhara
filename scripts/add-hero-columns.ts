/**
 * Pushpodhara: adds the columns of the new hero design (only adds, never removes).
 * Needed because the automatic schema push does not run on this database.
 *
 *   node --env-file=.env --import tsx scripts/add-hero-columns.ts
 *
 * Safe to run again.
 */
import config from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { getPayload } from 'payload'

const run = async () => {
  const payload = await getPayload({ config })
  const db = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: unknown[] }> } }).drizzle
  await db.execute(sql`
    ALTER TABLE "pages_blocks_ge_home_hero"
      ADD COLUMN IF NOT EXISTS "new_design" boolean,
      ADD COLUMN IF NOT EXISTS "hide_plots" boolean`)
  await db.execute(sql`
    ALTER TABLE "_pages_v_blocks_ge_home_hero"
      ADD COLUMN IF NOT EXISTS "new_design" boolean,
      ADD COLUMN IF NOT EXISTS "hide_plots" boolean`)
  const res = await db.execute(sql`
    SELECT table_name, column_name FROM information_schema.columns
    WHERE column_name IN ('new_design', 'hide_plots') ORDER BY 1, 2`)
  console.log(res.rows)
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
