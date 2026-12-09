/**
 * Idempotent migration: adds columns that newer code needs (Setting.pageHeadings, Booking start/end time).
 * Run with: tsx scripts/migrate.ts
 */
import "dotenv/config";
import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes("localhost") ? false : { rejectUnauthorized: false },
  connectionTimeoutMillis: 10_000,
});

async function run() {
  const client = await pool.connect();
  try {
    await client.query(`
      ALTER TABLE "Setting"
      ADD COLUMN IF NOT EXISTS "pageHeadings" TEXT NOT NULL DEFAULT '{}'
    `);
    console.log("✓ migrate: pageHeadings column ready");
    await client.query(`ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "startTime" TEXT`);
    await client.query(`ALTER TABLE "Booking" ADD COLUMN IF NOT EXISTS "endTime" TEXT`);
    await client.query(`CREATE INDEX IF NOT EXISTS "Booking_talentId_eventDate_idx" ON "Booking"("talentId", "eventDate")`);
    console.log("✓ migrate: booking time columns ready");
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((e) => {
  console.error("migrate failed:", e.message);
  process.exit(1);
});
