import { fail, ok } from '@/lib/http';
import { prisma } from '@/lib/prisma';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const item = await prisma.materialItem.findFirst({ where: { id, active: true } });
  if (!item) return fail('Material not found.', 'NOT_FOUND', 404);
  return ok({
    id: item.id,
    name: item.name,
    category: item.category,
    description: item.description,
    price: item.pricePkr,
    unit: item.unit,
    currency: 'PKR',
    imageUri: item.imageUri,
    surface: item.surface,
    styleTags: item.styleTags,
    isFavourite: false,
  });
}
