import { cookies } from "next/headers";
import { cache } from "react";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

const COOKIE = "yv_session";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: "USER" | "SUPERADMIN" | string;
};

function secretKey() {
  const secret = process.env.AUTH_SECRET || "yogovoyage-fallback-secret-key-32b";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(user: SessionUser & { sessionVersion?: number }) {
  const token = await new SignJWT({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    version: user.sessionVersion ?? 0,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secretKey());

  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function destroySession() {
  const jar = await cookies();
  jar.delete(COOKIE);
}

const readSessionUser = cache(async () => {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (!payload.sub || typeof payload.email !== "string") return null;
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true, role: true, phone: true, createdAt: true, active: true, sessionVersion: true, packageEmailOptIn: true },
    });
    if (!user?.active || user.sessionVersion !== (payload.version ?? 0)) return null;
    return user;
  } catch {
    return null;
  }
});

export async function getSession(): Promise<SessionUser | null> {
  const user = await readSessionUser();
  return user && { id: user.id, email: user.email, name: user.name, role: user.role };
}

export async function requireUser() {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHORIZED");
  return session;
}

export async function requireAdmin() {
  const session = await requireUser();
  if (session.role !== "SUPERADMIN") throw new Error("FORBIDDEN");
  return session;
}

export const getCurrentUser = readSessionUser;
