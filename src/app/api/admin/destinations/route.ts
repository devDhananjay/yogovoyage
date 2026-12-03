import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isEditorialImage } from "@/lib/site-editorial";

async function assertAdmin() {
  const session = await getSession();
  if (!session || session.role !== "SUPERADMIN") {
    return null;
  }
  return session;
}

export async function GET() {
  if (!(await assertAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const destinations = await prisma.destination.findMany({
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { packages: true } } },
  });
  return NextResponse.json({ destinations });
}

const schema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().toLowerCase().min(2).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use letters, numbers and hyphens for the slug."),
  name: z.string().min(2),
  shortDescription: z.string().min(5),
  description: z.string().min(10),
  image: z.string().trim().min(4).refine(isEditorialImage, "Upload a photo or enter a supported image URL."),
  startingPrice: z.number().int().positive(),
  region: z.string().min(2),
  bestTime: z.string().min(2),
  highlights: z.array(z.string()).default([]),
  published: z.boolean().optional(),
});

export async function POST(req: Request) {
  if (!(await assertAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = schema.parse(await req.json());
    const data = {
      slug: body.slug.trim().toLowerCase(),
      name: body.name.trim(),
      shortDescription: body.shortDescription.trim(),
      description: body.description.trim(),
      image: body.image.trim(),
      startingPrice: body.startingPrice,
      region: body.region.trim(),
      bestTime: body.bestTime.trim(),
      highlights: JSON.stringify(body.highlights),
      published: body.published ?? true,
    };

    const id = body.id;
    const destination = id
      ? await prisma.$transaction(async (tx) => {
          const existing = await tx.destination.findUniqueOrThrow({ where: { id }, select: { slug: true } });
          const updated = await tx.destination.update({ where: { id }, data });
          await tx.package.updateMany({
            where: { OR: [{ destinationId: id }, { destinationSlug: existing.slug }] },
            data: { destinationId: id, destinationSlug: updated.slug, destinationName: updated.name },
          });
          return updated;
        })
      : await prisma.destination.create({ data });

    return NextResponse.json({ ok: true, destination });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof z.ZodError ? error.issues[0]?.message : "Could not save destination." },
      { status: 400 },
    );
  }
}

export async function PATCH(req: Request) {
  if (!(await assertAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = z
    .object({
      id: z.string().trim().min(1),
      published: z.boolean().optional(),
      startingPrice: z.number().int().positive().optional(),
    })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid destination update." }, { status: 400 });
  }
  const body = parsed.data;

  const destination = await prisma.destination.update({
    where: { id: body.id },
    data: {
      published: body.published,
      startingPrice: body.startingPrice,
    },
  }).catch((error: unknown) => {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return null;
    throw error;
  });
  if (!destination) return NextResponse.json({ error: "Destination no longer exists." }, { status: 404 });

  return NextResponse.json({ ok: true, destination });
}

export async function DELETE(req: Request) {
  if (!(await assertAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }
  const { count } = await prisma.destination.deleteMany({ where: { id } });
  if (!count) return NextResponse.json({ error: "Destination no longer exists." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
