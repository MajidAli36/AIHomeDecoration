-- DB performance + pgvector (run after Prisma db push / migrate):
--   docker exec -i AIHomeDecoration-postgres psql -U AIHomeDecoration -d AIHomeDecoration < scripts/pgvector-embeddings.sql

CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

ALTER TABLE embeddings
  ADD COLUMN IF NOT EXISTS embedding vector(1536);

ALTER TABLE embeddings
  ADD COLUMN IF NOT EXISTS content text;

ALTER TABLE embeddings
  ADD COLUMN IF NOT EXISTS "updatedAt" timestamptz DEFAULT NOW();

-- HNSW for dynamic upserts (better than IVFFlat for our catalogue size).
DROP INDEX IF EXISTS embeddings_embedding_ivfflat;
CREATE INDEX IF NOT EXISTS embeddings_embedding_hnsw
  ON embeddings
  USING hnsw (embedding vector_cosine_ops);

CREATE INDEX IF NOT EXISTS embeddings_entity_type_idx
  ON embeddings ("entityType");

-- Catalogue btree indexes
CREATE INDEX IF NOT EXISTS furniture_active_category_idx
  ON furniture_items (active, category);
CREATE INDEX IF NOT EXISTS furniture_active_country_name_idx
  ON furniture_items (active, "countryCode", name);
CREATE INDEX IF NOT EXISTS materials_active_category_idx
  ON material_items (active, category);
CREATE INDEX IF NOT EXISTS materials_active_country_name_idx
  ON material_items (active, "countryCode", name);

-- Trigram GIN for ILIKE / contains search
CREATE INDEX IF NOT EXISTS furniture_name_trgm_idx
  ON furniture_items USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS furniture_description_trgm_idx
  ON furniture_items USING gin (description gin_trgm_ops);
CREATE INDEX IF NOT EXISTS materials_name_trgm_idx
  ON material_items USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS materials_description_trgm_idx
  ON material_items USING gin (description gin_trgm_ops);

-- Core user-scoped list indexes
CREATE INDEX IF NOT EXISTS projects_user_updated_idx
  ON projects ("userId", "updatedAt" DESC);
CREATE INDEX IF NOT EXISTS estimates_user_updated_idx
  ON estimates ("userId", "updatedAt" DESC);
CREATE INDEX IF NOT EXISTS designs_user_saved_updated_idx
  ON designs ("userId", saved, "updatedAt" DESC);
CREATE INDEX IF NOT EXISTS designs_room_created_idx
  ON designs ("roomId", "createdAt" DESC);
CREATE INDEX IF NOT EXISTS designs_result_url_idx
  ON designs ("resultUrl");
CREATE INDEX IF NOT EXISTS ai_jobs_design_id_idx
  ON ai_jobs ("designId");
CREATE INDEX IF NOT EXISTS ai_jobs_user_status_idx
  ON ai_jobs ("userId", status);
CREATE INDEX IF NOT EXISTS credit_tx_ref_idx
  ON credit_transactions ("refId");
CREATE INDEX IF NOT EXISTS users_phone_idx
  ON users (phone);
CREATE INDEX IF NOT EXISTS country_rate_lines_country_idx
  ON country_rate_lines ("countryCode");

-- Optional column if Prisma has not pushed yet
ALTER TABLE ai_jobs
  ADD COLUMN IF NOT EXISTS "designId" text;
