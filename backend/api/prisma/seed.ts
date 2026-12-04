import { createHash, randomUUID } from 'node:crypto';

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

import { seedCatalogues } from './seedCatalogues';
import { SEED_RATE_BOOKS } from './seedRates';

const prisma = new PrismaClient();

function mockEmbeddingFromText(text: string, dims = 1536): number[] {
  const seed = createHash('sha256').update(text).digest();
  const out = new Array<number>(dims);
  for (let i = 0; i < dims; i += 1) {
    const b = seed[i % seed.length] ?? 0;
    out[i] = ((b / 255) * 2 - 1) * (1 / Math.sqrt(dims));
  }
  return out;
}

async function upsertEmbedding(entityType: string, entityId: string, content: string) {
  const dims = 1536;
  const literal = `[${mockEmbeddingFromText(content, dims)
    .map((v) => v.toFixed(8))
    .join(',')}]`;
  await prisma.$executeRawUnsafe(
    `
    INSERT INTO embeddings (id, "entityType", "entityId", embedding, model, dims, content, "createdAt", "updatedAt")
    VALUES ($1, $2, $3, $4::vector, 'mock-hash-v1', $5, $6, NOW(), NOW())
    ON CONFLICT ("entityType", "entityId")
    DO UPDATE SET
      embedding = EXCLUDED.embedding,
      content = EXCLUDED.content,
      "updatedAt" = NOW()
    `,
    randomUUID(),
    entityType,
    entityId,
    literal,
    dims,
    content,
  );
}

async function seedRateBooks() {
  const now = new Date();
  for (const book of SEED_RATE_BOOKS) {
    await prisma.countryRateBook.upsert({
      where: { countryCode: book.countryCode },
      update: {
        countryLabel: book.countryLabel,
        currency: book.currency,
        lastUpdated: now,
        source: 'market_sample',
        sourceNote: book.sourceNote,
        scopeLabels: book.scopeLabels,
        quantityLabels: book.quantityLabels,
      },
      create: {
        countryCode: book.countryCode,
        countryLabel: book.countryLabel,
        currency: book.currency,
        lastUpdated: now,
        source: 'market_sample',
        sourceNote: book.sourceNote,
        scopeLabels: book.scopeLabels,
        quantityLabels: book.quantityLabels,
      },
    });

    for (const rate of book.rates) {
      await prisma.countryRateLine.upsert({
        where: {
          countryCode_rateId: {
            countryCode: book.countryCode,
            rateId: rate.id,
          },
        },
        update: {
          name: rate.name,
          category: rate.category,
          unit: rate.unit,
          economy: rate.economy,
          standard: rate.standard,
          premium: rate.premium,
          lastUpdated: now,
          source: 'market_sample',
        },
        create: {
          countryCode: book.countryCode,
          rateId: rate.id,
          name: rate.name,
          category: rate.category,
          unit: rate.unit,
          economy: rate.economy,
          standard: rate.standard,
          premium: rate.premium,
          lastUpdated: now,
          source: 'market_sample',
        },
      });
    }
  }
}

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10);

  const user = await prisma.user.upsert({
    where: { email: 'demo@aihomedecoration.app' },
    update: { countryCode: 'PK' },
    create: {
      email: 'demo@aihomedecoration.app',
      fullName: 'Demo User',
      passwordHash,
      phone: '+923001234567',
      onboardingComplete: true,
      profileSetupComplete: true,
      creditBalance: 100,
      planId: 'starter',
      countryCode: 'PK',
    },
  });

  await seedRateBooks();

  await prisma.furnitureItem.deleteMany({});
  await prisma.materialItem.deleteMany({});

  const furniture = await Promise.all([
    prisma.furnitureItem.create({
      data: {
        name: 'Karachi Sofa 3-Seater',
        category: 'Sofa',
        description: 'Sample catalogue sofa for Pakistan living rooms.',
        pricePkr: 85000,
        imageUri: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
        widthCm: 210,
        heightCm: 90,
        depthCm: 95,
        styleTags: ['modern', 'contemporary'],
        countryCode: 'PK',
      },
    }),
    prisma.furnitureItem.create({
      data: {
        name: 'Lahore Dining Table',
        category: 'Table',
        description: '6-seater sample dining table.',
        pricePkr: 62000,
        imageUri: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=800',
        widthCm: 180,
        heightCm: 75,
        depthCm: 90,
        styleTags: ['traditional', 'modern-pakistani'],
        countryCode: 'PK',
      },
    }),
    prisma.furnitureItem.create({
      data: {
        name: 'Modern Lounge Chair',
        category: 'Chair',
        description: 'Accent lounge chair for living rooms.',
        pricePkr: 28000,
        imageUri: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800',
        widthCm: 80,
        heightCm: 90,
        depthCm: 85,
        styleTags: ['modern', 'minimal'],
        countryCode: 'PK',
      },
    }),
  ]);

  const materials = await Promise.all([
    prisma.materialItem.create({
      data: {
        name: 'Matte Wall Paint — Sage',
        category: 'Paint',
        description: 'Sample interior paint rate.',
        pricePkr: 1200,
        unit: 'litre',
        surface: 'wall',
        imageUri: 'https://images.unsplash.com/photo-1562259949-e8e7449bc162?w=800',
        styleTags: ['minimal', 'modern'],
        countryCode: 'PK',
      },
    }),
    prisma.materialItem.create({
      data: {
        name: 'Porcelain Floor Tile 60x60',
        category: 'Tile',
        description: 'Sample floor tile.',
        pricePkr: 2500,
        unit: 'sqm',
        surface: 'floor',
        imageUri: 'https://images.unsplash.com/photo-1615971677493-dec01b07cab8?w=800',
        styleTags: ['contemporary'],
        countryCode: 'PK',
      },
    }),
    prisma.materialItem.create({
      data: {
        name: 'Exterior Weather Coat',
        category: 'Paint',
        description: 'Sample exterior paint.',
        pricePkr: 1650,
        unit: 'litre',
        surface: 'exterior',
        imageUri: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800',
        styleTags: ['durable'],
        countryCode: 'PK',
      },
    }),
  ]);

  await seedCatalogues(prisma);

  // pgvector demo embeddings (mock vectors) for similarity search.
  try {
    for (const item of furniture) {
      await upsertEmbedding(
        'furniture',
        item.id,
        `${item.name} ${item.category} ${item.description} ${item.styleTags.join(' ')}`,
      );
    }
    for (const item of materials) {
      await upsertEmbedding(
        'material',
        item.id,
        `${item.name} ${item.category} ${item.description} ${item.styleTags.join(' ')}`,
      );
    }
    console.log('Seeded pgvector embeddings for furniture + materials');
  } catch (error) {
    console.warn(
      'Skipping embeddings seed (run scripts/pgvector-embeddings.sql after migrate):',
      error instanceof Error ? error.message : error,
    );
  }

  console.log('Seeded demo user:', user.email, '(Password123!)');
  console.log('Seeded country rate books:', SEED_RATE_BOOKS.map((b) => b.countryCode).join(', '));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
