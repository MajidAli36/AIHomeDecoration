#!/bin/sh
set -eu

echo "[bootstrap] prisma generate"
npx prisma generate

echo "[bootstrap] prisma db push"
npx prisma db push --skip-generate

if [ -f /scripts/pgvector-embeddings.sql ]; then
  echo "[bootstrap] applying optimized indexes / pgvector SQL"
  npx prisma db execute --file /scripts/pgvector-embeddings.sql --schema prisma/schema.prisma
else
  echo "[bootstrap] WARNING: /scripts/pgvector-embeddings.sql missing — skip indexes"
fi

echo "[bootstrap] seed"
npx tsx prisma/seed.ts

echo "[bootstrap] done"
