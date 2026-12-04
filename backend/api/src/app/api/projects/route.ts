import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { fail, ok } from '@/lib/http';
import { mapProject } from '@/lib/mappers';
import { parseLimit } from '@/lib/pagination';
import { prisma } from '@/lib/prisma';

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(''),
  propertyType: z.string().min(1),
  location: z.string().default(''),
  status: z.string().optional(),
  coverUri: z.string().nullable().optional(),
  photoUris: z.array(z.string()).optional(),
});

export async function GET(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);

  const url = new URL(req.url);
  const limit = parseLimit(url.searchParams.get('limit'), 40, 100);
  const cursor = url.searchParams.get('cursor') || undefined;
  const status = url.searchParams.get('status') || undefined;

  const projects = await prisma.project.findMany({
    where: {
      userId: user.id,
      ...(status ? { status } : {}),
    },
    select: {
      id: true,
      title: true,
      description: true,
      propertyType: true,
      location: true,
      status: true,
      coverUri: true,
      photoUris: true,
      createdAt: true,
      updatedAt: true,
      rooms: {
        orderBy: { createdAt: 'asc' },
        take: 40,
        select: {
          id: true,
          projectId: true,
          name: true,
          roomType: true,
          width: true,
          length: true,
          height: true,
          unit: true,
          notes: true,
          measurements: true,
          scanId: true,
          createdAt: true,
          updatedAt: true,
          photos: {
            orderBy: { createdAt: 'asc' },
            take: 6,
            select: {
              id: true,
              uri: true,
              source: true,
              createdAt: true,
            },
          },
        },
      },
    },
    orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
    take: limit,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
  });

  return ok(projects.map(mapProject));
}

export async function POST(req: Request) {
  const user = await requireUser(req);
  if (!user) return fail('Unauthorized.', 'UNAUTHORIZED', 401);

  try {
    const body = createSchema.parse(await req.json());
    const project = await prisma.project.create({
      data: {
        userId: user.id,
        title: body.title,
        description: body.description,
        propertyType: body.propertyType,
        location: body.location,
        status: body.status ?? 'Draft',
        coverUri: body.coverUri ?? null,
        photoUris: body.photoUris ?? [],
      },
      include: { rooms: { include: { photos: true } } },
    });
    return ok(mapProject(project), { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return fail('Invalid project payload.', 'VALIDATION', 400);
    }
    console.error(error);
    return fail('Could not create project.', 'SERVER', 500);
  }
}
