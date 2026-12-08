-- migration_v4.sql — réactions aux messages et rappels d'événements (relançable sans risque)
CREATE TABLE IF NOT EXISTS message_reactions (
  discussion_id INTEGER NOT NULL REFERENCES discussions(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  emoji VARCHAR(8) NOT NULL,
  PRIMARY KEY (discussion_id, user_id, emoji)
);
ALTER TABLE evenements ADD COLUMN IF NOT EXISTS rappel_envoye BOOLEAN DEFAULT false;
