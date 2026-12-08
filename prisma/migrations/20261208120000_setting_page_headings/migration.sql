-- Per-page hero copy for /admin/settings. IF NOT EXISTS: databases already
-- patched by scripts/migrate.ts have this column, so this is a no-op there.
ALTER TABLE "Setting" ADD COLUMN IF NOT EXISTS "pageHeadings" TEXT NOT NULL DEFAULT '{}';
