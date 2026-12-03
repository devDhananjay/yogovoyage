import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { todayISODate } from "@/lib/enquiry";
import { completedTripStatus, tripReviewMaxLength } from "@/lib/trip-feedback";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }

  const trips = await prisma.pastTrip.findMany({
    where: { userId: session.id },
    include: { package: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ trips });
}

const schema = z.object({
  title: z.string().trim().min(2, "Enter a title with at least two characters."),
  destination: z.string().trim().min(1, "Enter a destination."),
  travelDate: z.union([z.iso.date(), z.literal("")]).optional(),
  status: z.string().trim().toLowerCase().optional(),
  notes: z.string().optional(),
  packageId: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid trip details." }, { status: 400 });
  }
  const body = parsed.data;
  if (body.travelDate && body.travelDate > todayISODate()) {
    return NextResponse.json({ error: "Choose a past date for your trip history." }, { status: 400 });
  }
  if (body.packageId && !(await prisma.package.findUnique({ where: { id: body.packageId }, select: { id: true } }))) {
    return NextResponse.json({ error: "Package not found." }, { status: 404 });
  }
  const trip = await prisma.pastTrip.create({
    data: {
      userId: session.id,
      title: body.title.trim(),
      destination: body.destination.trim(),
      travelDate: body.travelDate || null,
      status: body.status || completedTripStatus,
      notes: body.notes || null,
      packageId: body.packageId || null,
    },
  });

  return NextResponse.json({ ok: true, trip });
}

const feedbackSchema = z.object({
  id: z.string().trim().min(1),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  review: z.string().trim().max(tripReviewMaxLength, `Keep your review within ${tripReviewMaxLength} characters.`).nullable().optional(),
}).refine(({ rating, review }) => rating !== undefined || review !== undefined);

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }

  const parsed = feedbackSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const error = parsed.error.issues[0]?.path[0] === "review"
      ? parsed.error.issues[0].message
      : "Provide a review or choose a rating from 1 to 5 stars.";
    return NextResponse.json({ error }, { status: 400 });
  }

  const { id, rating, review } = parsed.data;
  const owner = { id, userId: session.id };
  const updatedReview = review === undefined ? undefined : review || null;
  const result = await prisma.pastTrip.updateMany({
    where: {
      ...owner,
      status: completedTripStatus,
      OR: [{ travelDate: null }, { travelDate: { lte: todayISODate() } }],
    },
    data: { rating, review: updatedReview },
  });
  if (!result.count) {
    const trip = await prisma.pastTrip.findFirst({ where: owner, select: { id: true } });
    return trip
      ? NextResponse.json({ error: "You can review this trip once it is completed." }, { status: 409 })
      : NextResponse.json({ error: "Trip was not found in your history." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, rating, review: updatedReview });
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }

  const id = new URL(req.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  await prisma.pastTrip.deleteMany({ where: { id, userId: session.id } });
  return NextResponse.json({ ok: true });
}
