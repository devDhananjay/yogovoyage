import { z } from "zod";
import { prisma } from "@/lib/db";

const visitorSchema = z.object({ id: z.uuidv4() });

export async function GET() {
  return Response.json({ total: await prisma.siteVisitor.count() }, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: Request) {
  const type = request.headers.get("content-type")?.split(";")[0]?.trim();
  if (request.headers.get("sec-fetch-site") === "cross-site" || type !== "application/json") {
    return Response.json({ error: "Send a same-site JSON request." }, { status: 403 });
  }
  const visitor = visitorSchema.safeParse(await request.json().catch(() => null));
  if (!visitor.success) {
    return Response.json({ error: "Invalid visitor ID." }, { status: 400 });
  }

  await prisma.$executeRaw`
    INSERT INTO "SiteVisitor" ("id") VALUES (${visitor.data.id.toLowerCase()})
    ON CONFLICT ("id") DO NOTHING
  `;
  return GET();
}
