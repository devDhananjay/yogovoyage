import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { readPackageStays } from "@/lib/package-stays";
import { packageDetailsSchema } from "@/lib/package-details.server";
import { isEditorialImage } from "@/lib/site-editorial";
import { queuePackageEmails } from "@/lib/package-email.server";
import { getSiteSettings } from "@/lib/site-settings.server";

async function assertAdmin() {
  const session = await getSession();
  if (!session || session.role !== "SUPERADMIN") return null;
  return session;
}

export async function GET() {
  if (!(await assertAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const packages = await prisma.package.findMany({
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ packages });
}

const schema = z.object({
  id: z.string().optional(),
  draft: z.object({ id: z.uuidv4(), revision: z.number().int().positive() }).optional(),
  slug: z.string().trim().toLowerCase().min(2).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use letters, numbers and hyphens for the slug."),
  name: z.string().min(2),
  destinationName: z.string().min(2),
  destinationSlug: z.string().min(2),
  duration: z.string().min(2),
  nights: z.number().int().min(1),
  days: z.number().int().min(1),
  startingPrice: z.number().int().positive(),
  originalPrice: z.number().int().positive().optional().nullable(),
  emiFrom: z.number().int().positive().optional().nullable(),
  category: z.enum(["domestic", "international"]),
  tripType: z.string().min(2),
  rating: z.number().min(0).max(5).optional(),
  reviewCount: z.number().int().nonnegative().optional(),
  badge: z.string().optional().nullable(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  image: z.string().trim().min(4).refine(isEditorialImage, "Upload a cover image or use a supported image URL."),
  overview: z.string().min(10),
  highlights: z.array(z.string()).default([]),
  gallery: z.array(z.string().trim().min(1).refine(isEditorialImage, "Upload the gallery photos or use supported image URLs.")).default([]),
  inclusions: z.array(z.string()).default([]),
  exclusions: z.array(z.string()).default([]),
  hotels: z.array(z.string()).optional(),
  hotelOptions: z.array(z.object({
    name: z.string().trim().min(1, "Enter a name for each hotel option."),
    category: z.string(),
    description: z.string(),
    image: z.string().refine(isEditorialImage, "Upload a hotel image or use a supported image URL."),
  })).optional(),
  transportation: z.array(z.string()).optional(),
  importantInfo: z.array(z.string()).optional(),
  detailContent: packageDetailsSchema.optional(),
  itinerary: z
    .array(
      z.object({
        day: z.number().int().positive(),
        title: z.string().min(1),
        description: z.string().min(1),
        image: z.string().refine(isEditorialImage, "Upload an itinerary image or use a supported image URL.").optional(),
      }),
    )
    .optional(),
  faqs: z
    .array(
      z.object({
        question: z.string().min(1),
        answer: z.string().min(1),
      }),
    )
    .optional(),
});

class DraftConflict extends Error {}

export async function POST(req: Request) {
  const admin = await assertAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const userId = admin.id;

  try {
    const body = schema.parse(await req.json());
    const dest = await prisma.destination.findUnique({
      where: { slug: body.destinationSlug.trim().toLowerCase() },
    });

    const shared = {
      slug: body.slug.trim().toLowerCase(),
      name: body.name.trim(),
      destinationName: body.destinationName.trim(),
      destinationSlug: body.destinationSlug.trim().toLowerCase(),
      destinationId: dest?.id ?? null,
      duration: body.duration.trim(),
      nights: body.nights,
      days: body.days,
      startingPrice: body.startingPrice,
      originalPrice: body.originalPrice ?? null,
      emiFrom: body.emiFrom ?? null,
      category: body.category,
      tripType: body.tripType,
      rating: body.rating ?? 4.5,
      reviewCount: body.reviewCount ?? 0,
      badge: body.badge || null,
      featured: body.featured ?? false,
      published: body.published ?? true,
      image: body.image,
      gallery: JSON.stringify(body.gallery.length ? body.gallery : [body.image]),
      highlights: JSON.stringify(body.highlights),
      overview: body.overview,
      inclusions: JSON.stringify(body.inclusions),
      exclusions: JSON.stringify(body.exclusions),
      detailContent: body.detailContent === undefined ? undefined : JSON.stringify(body.detailContent),
      transportation: JSON.stringify(
        body.transportation !== undefined
          ? body.transportation
          : ["Private/SIC transfers as per plan"],
      ),
      importantInfo: JSON.stringify(
        body.importantInfo !== undefined
          ? body.importantInfo
          : ["Passport / ID required for all travellers"],
      ),
    };

    const itineraryJson = JSON.stringify(
      body.itinerary !== undefined
        ? body.itinerary
        : [
            {
              day: 1,
              title: "Arrival",
              description: "Airport transfer and hotel check-in.",
            },
          ],
    );
    const faqsJson = JSON.stringify(
      body.faqs !== undefined
        ? body.faqs
        : [
            {
              question: "Can this package be customised?",
              answer: "Yes — share dates and preferences with our team.",
            },
          ],
    );

    async function save(db: Prisma.TransactionClient) {
      if (body.draft) {
        const draft = await db.packageDraft.findFirst({
          where: { ...body.draft, userId, packageId: body.id || null },
        });
        if (!draft) throw new DraftConflict("This draft changed. Reopen it to continue.");

        if (draft.packageId) {
          const current = await db.package.findUnique({
            where: { id: draft.packageId },
            select: { updatedAt: true },
          });
          if (current?.updatedAt.getTime() !== draft.packageUpdatedAt?.getTime()) {
            throw new DraftConflict("The live package changed after this draft started. Your draft is still saved.");
          }
        }
        await db.packageDraft.delete({ where: { id: draft.id } });
      }

      if (body.id) {
        const existing = (body.hotels !== undefined || body.hotelOptions !== undefined)
          ? await db.package.findUniqueOrThrow({ where: { id: body.id }, select: { hotels: true } })
          : undefined;
        const stays = existing ? readPackageStays(existing.hotels) : undefined;
        return db.package.update({
          where: { id: body.id },
          data: {
            ...shared,
            rating: body.rating,
            reviewCount: body.reviewCount,
            hotels: stays ? JSON.stringify({ notes: body.hotels ?? stays.hotels, options: body.hotelOptions ?? stays.hotelOptions }) : undefined,
            transportation: body.transportation ? shared.transportation : undefined,
            importantInfo: body.importantInfo ? shared.importantInfo : undefined,
            ...(body.itinerary ? { itinerary: itineraryJson } : {}),
            ...(body.faqs ? { faqs: faqsJson } : {}),
          },
        });
      }

      return db.package.create({
        data: {
          ...shared,
          hotels: JSON.stringify({ notes: body.hotels ?? ["As per selected package category"], options: body.hotelOptions ?? [] }),
          itinerary: itineraryJson,
          faqs: faqsJson,
        },
      });
    }

    const company = shared.published ? (await getSiteSettings()).company : undefined;
    const result = await prisma.$transaction(async (db) => {
      const tour = await save(db);
      const emailsQueued = company && !tour.firstPublishedAt ? await queuePackageEmails(db, tour, company) : 0;
      return { package: tour, emailsQueued };
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    if (e instanceof DraftConflict) return NextResponse.json({ error: e.message }, { status: 409 });
    const message =
      e instanceof z.ZodError ? e.issues[0]?.message || "Invalid package data." : "Save failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  if (!(await assertAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = z
    .object({
      id: z.string().trim().min(1),
      startingPrice: z.number().int().positive().optional(),
      originalPrice: z.number().int().positive().nullable().optional(),
      emiFrom: z.number().int().positive().nullable().optional(),
      featured: z.boolean().optional(),
      published: z.boolean().optional(),
      badge: z.string().nullable().optional(),
    })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid package update." }, { status: 400 });
  }
  const body = parsed.data;

  const company = body.published ? (await getSiteSettings()).company : undefined;
  const result = await prisma.$transaction(async (db) => {
    const tour = await db.package.update({
      where: { id: body.id },
      data: {
        startingPrice: body.startingPrice,
        originalPrice: body.originalPrice,
        emiFrom: body.emiFrom,
        featured: body.featured,
        published: body.published,
        badge: body.badge,
      },
    });
    const emailsQueued = company && !tour.firstPublishedAt ? await queuePackageEmails(db, tour, company) : 0;
    return { package: tour, emailsQueued };
  }).catch((error: unknown) => {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return null;
    throw error;
  });
  if (!result) return NextResponse.json({ error: "Package no longer exists." }, { status: 404 });

  return NextResponse.json({ ok: true, ...result });
}

export async function DELETE(req: Request) {
  if (!(await assertAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }
  const { count } = await prisma.package.deleteMany({ where: { id } });
  if (!count) return NextResponse.json({ error: "Package no longer exists." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
