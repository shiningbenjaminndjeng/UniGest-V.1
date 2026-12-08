-- migration_v5.sql — photo de profil, documents épinglés, annonces (relançable sans risque)
ALTER TABLE users ADD COLUMN IF NOT EXISTS photo TEXT;
ALTER TABLE cours_documents ADD COLUMN IF NOT EXISTS epingle BOOLEAN DEFAULT false;
CREATE TABLE IF NOT EXISTS annonces (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  titre VARCHAR(150) NOT NULL,
  competence VARCHAR(100),
  description TEXT,
  contact VARCHAR(150),
  created_at TIMESTAMP DEFAULT NOW()
);
