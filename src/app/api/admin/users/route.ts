import { Prisma } from "@prisma/client";
import { z } from "zod";
import { createSession, getSession, hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { userRoles } from "@/lib/admin-users";
import { adminUserSelect, toAdminUser } from "@/lib/admin-users.server";

const details = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  phone: z.string().trim().max(32).nullable().optional(),
  role: z.enum(userRoles),
  active: z.boolean(),
  packageEmailOptIn: z.boolean(),
});
const password = z.string().min(8, "Use at least 8 characters for the password.")
  .refine((value) => Buffer.byteLength(value, "utf8") <= 72, "Use a shorter password.");
const createUser = details.extend({ password });
const updateUser = details.extend({ id: z.string().min(1), updatedAt: z.iso.datetime(), password: password.optional() });
const deleteUser = z.object({ id: z.string().min(1), updatedAt: z.iso.datetime() });

class UserChangeError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function verifyAdmin(db: Prisma.TransactionClient, id: string) {
  const admin = await db.user.findFirst({ where: { id, active: true, role: "SUPERADMIN" }, select: { id: true } });
  if (!admin) throw new UserChangeError("Your admin access has changed.", 403);
}

function errorResponse(error: unknown) {
  if (error instanceof UserChangeError) return Response.json({ error: error.message }, { status: error.status });
  if (error instanceof z.ZodError) return Response.json({ error: error.issues[0]?.message }, { status: 400 });
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return Response.json({ error: "That email is already in use." }, { status: 409 });
    if (error.code === "P2025") return Response.json({ error: "The user changed. Refresh the list and try again." }, { status: 409 });
  }
  return Response.json({ error: "Could not save the user change. Please try again." }, { status: 500 });
}

export async function GET() {
  const session = await getSession();
  if (session?.role !== "SUPERADMIN") return Response.json({ error: "Forbidden" }, { status: 403 });
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" }, select: adminUserSelect });
  return Response.json({ users: users.map((user) => ({ ...toAdminUser(user), _count: user._count })) }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const session = await getSession();
  if (session?.role !== "SUPERADMIN") return Response.json({ error: "Forbidden" }, { status: 403 });
  try {
    const { password: value, phone, ...body } = createUser.parse(await request.json().catch(() => null));
    const passwordHash = await hashPassword(value);
    const user = await prisma.$transaction(async (db) => {
      await verifyAdmin(db, session.id);
      return db.user.create({ data: { ...body, phone: phone || null, passwordHash }, select: adminUserSelect });
    });
    return Response.json({ user: toAdminUser(user) }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (session?.role !== "SUPERADMIN") return Response.json({ error: "Forbidden" }, { status: 403 });
  try {
    const { id, updatedAt, password: value, phone, ...body } = updateUser.parse(await request.json().catch(() => null));
    const ownAccount = id === session.id;
    if (ownAccount && (!body.active || body.role !== "SUPERADMIN")) {
      throw new UserChangeError("Another superadmin must change your own role or active status.", 409);
    }
    const passwordHash = value ? await hashPassword(value) : undefined;
    const user = await prisma.$transaction(async (db) => {
      await verifyAdmin(db, session.id);
      const current = await db.user.findUnique({ where: { id }, select: { email: true, active: true, updatedAt: true } });
      if (!current) throw new UserChangeError("User is no longer available.", 404);
      if (current.updatedAt.toISOString() !== updatedAt) {
        throw new UserChangeError("The user changed. Refresh the list and try again.", 409);
      }
      const revoke = Boolean(passwordHash) || body.email !== current.email || body.active !== current.active;
      return db.user.update({
        where: { id, updatedAt: current.updatedAt },
        data: { ...body, phone: phone || null, passwordHash, sessionVersion: revoke ? { increment: 1 } : undefined },
        select: { ...adminUserSelect, sessionVersion: true },
      });
    });
    if (ownAccount) await createSession(user);
    return Response.json({ user: toAdminUser(user) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (session?.role !== "SUPERADMIN") return Response.json({ error: "Forbidden" }, { status: 403 });
  try {
    const { id, updatedAt } = deleteUser.parse(await request.json().catch(() => null));
    if (id === session.id) throw new UserChangeError("Another superadmin must delete your own account.", 409);
    await prisma.$transaction(async (db) => {
      await verifyAdmin(db, session.id);
      await db.user.delete({ where: { id, updatedAt: new Date(updatedAt) }, select: { id: true } });
    });
    return Response.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
