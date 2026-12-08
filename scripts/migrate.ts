/**
 * Idempotent migration: adds the pageHeadings column to Setting if it doesn't exist.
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
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((e) => {
  console.error("migrate failed:", e.message);
  process.exit(1);
});
