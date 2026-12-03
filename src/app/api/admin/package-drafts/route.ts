import { Prisma } from "@prisma/client";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { packageDraftSchema, readPackageDraft } from "@/lib/package-draft.server";

export async function GET(request: Request) {
  const session = await getSession();
  if (session?.role !== "SUPERADMIN") return Response.json({ error: "Forbidden" }, { status: 403 });

  const id = new URL(request.url).searchParams.get("id");
  if (!id) return Response.json({ error: "Choose a draft to resume." }, { status: 400 });

  const draft = await prisma.packageDraft.findFirst({ where: { id, userId: session.id } });
  if (!draft) return Response.json({ error: "Draft is no longer available." }, { status: 404 });
  return Response.json({ draft: readPackageDraft(draft) }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (session?.role !== "SUPERADMIN") return Response.json({ error: "Forbidden" }, { status: 403 });

  const parsed = packageDraftSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "The draft has invalid form data." }, { status: 400 });

  const { id, form, section, packageUpdatedAt, revision } = parsed.data;
  const packageId = form.id || null;
  if (Boolean(packageId) !== Boolean(packageUpdatedAt)) {
    return Response.json({ error: "Reopen the package before saving a draft." }, { status: 400 });
  }
  const content = JSON.stringify(form);

  try {
    const draft = await prisma.$transaction(async (tx) => {
      const current = await tx.packageDraft.findUnique({ where: { id } });
      if (!current) {
        if (revision !== undefined) return null;
        return tx.packageDraft.create({ data: { id, userId: session.id, packageId, packageUpdatedAt, content, section } });
      }
      if (current.userId !== session.id || current.packageId !== packageId) return null;
      if (current.content === content && current.section === section) return current;
      if (current.revision !== revision) return null;

      return tx.packageDraft.update({
        where: { id, revision },
        data: { content, section, revision: { increment: 1 } },
      });
    });
    if (!draft) {
      return Response.json({ error: "This draft changed in another tab. Reopen it to continue." }, { status: 409 });
    }
    return Response.json({ draft: readPackageDraft(draft) });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2002", "P2003", "P2025"].includes(error.code)) {
      return Response.json({ error: "The package or draft changed. Reopen it to continue." }, { status: 409 });
    }
    throw error;
  }
}
