export const userRoles = ["USER", "SUPERADMIN"] as const;
export type UserRole = (typeof userRoles)[number];

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  active: boolean;
  packageEmailOptIn: boolean;
  createdAt: string;
  updatedAt: string;
  favorites: number;
  savedPlans: number;
  pastTrips: number;
};
