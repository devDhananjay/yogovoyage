import "server-only";
import type { Prisma } from "@prisma/client";
import type { AdminUser } from "./admin-users";

export const adminUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  active: true,
  packageEmailOptIn: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { favorites: true, savedPlans: true, pastTrips: true } },
} satisfies Prisma.UserSelect;

export function toAdminUser({
  id, name, email, phone, role, active, packageEmailOptIn, createdAt, updatedAt, _count,
}: Prisma.UserGetPayload<{ select: typeof adminUserSelect }>): AdminUser {
  return {
    id, name, email, phone, role, active, packageEmailOptIn,
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
    ..._count,
  };
}
