import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { mapRoom } from '@/lib/mappers';
import { prisma } from '@/lib/prisma';
import { uploadObject } from '@/lib/r2';

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);
  const { id } = await ctx.params;

  const room = await prisma.room.findFirst({
    where: { id, project: { userId: user.id } },
    include: { photos: true },
  });
  if (!room) return fail('Room not found.', 'NOT_FOUND', 404);

  try {
    const form = await req.formData();
    const file = form.get('file') ?? form.get('image');
    const source = String(form.get('source') ?? 'gallery');
    const uriField = form.get('uri');

    let uri: string | null = typeof uriField === 'string' ? uriField : null;

    if (file && typeof file !== 'string') {
      const blob = file as File;
      const bytes = Buffer.from(await blob.arrayBuffer());
      const uploaded = await uploadObject({
        bytes,
        contentType: blob.type || 'image/jpeg',
        folder: `rooms/${id}`,
        fileName: blob.name || undefined,
      });
      uri = uploaded.uri;
    }

    if (!uri) {
      return fail('Provide file or uri.', 'VALIDATION', 400);
    }

    await prisma.roomPhoto.create({
      data: { roomId: id, uri, source },
    });

    const updated = await prisma.room.findUniqueOrThrow({
      where: { id },
      include: { photos: true },
    });
    return ok(mapRoom(updated), { status: 201 });
  } catch (error) {
    console.error(error);
    return fail('Could not upload image.', 'SERVER', 500);
  }
}
