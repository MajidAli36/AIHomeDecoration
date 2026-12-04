import { fail, ok } from '@/lib/http';
import { getCountryRateBook } from '@/lib/rates';

const ALLOWED = new Set(['PK', 'US', 'AE', 'GB', 'SA', 'OTHER']);

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ countryCode: string }> },
) {
  try {
    const { countryCode } = await ctx.params;
    const code = countryCode.toUpperCase();
    if (!ALLOWED.has(code)) {
      return fail('Unsupported country code.', 'VALIDATION', 400);
    }

    const book = await getCountryRateBook(code);
    if (!book) {
      return fail('Rate book not found. Run prisma seed.', 'NOT_FOUND', 404);
    }

    return ok(book, {
      headers: {
        'Cache-Control': 'public, max-age=60, stale-while-revalidate=300',
      },
    });
  } catch (error) {
    console.error(error);
    return fail('Could not load rates.', 'SERVER', 500);
  }
}
