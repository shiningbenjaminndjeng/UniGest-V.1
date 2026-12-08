-- migration_v3.sql — réponses et tags dans les discussions (sans risque : peut être relancé)
ALTER TABLE discussions ADD COLUMN IF NOT EXISTS reply_to INTEGER REFERENCES discussions(id) ON DELETE SET NULL;
ALTER TABLE discussions ADD COLUMN IF NOT EXISTS mentions INTEGER[] DEFAULT '{}';
