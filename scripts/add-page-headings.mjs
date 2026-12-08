import { Pool } from "pg";
import { config } from "dotenv";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, "../.env") });

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

try {
  await pool.query(`ALTER TABLE "Setting" ADD COLUMN IF NOT EXISTS "pageHeadings" TEXT NOT NULL DEFAULT '{}'`);
  console.log("pageHeadings column added (or already existed)");
} catch (e) {
  console.error("failed:", e.message);
} finally {
  await pool.end();
}
