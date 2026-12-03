import { Globe, Heart, MapPin, Mountain, Palmtree, Sparkles, Users, type LucideIcon } from "lucide-react";
import type { PackageCategory, TripType } from "@/types";

export const categoryIcons: Record<PackageCategory, LucideIcon> = {
  domestic: MapPin,
  international: Globe,
};

export const tripStyleIcons: Record<TripType, LucideIcon> = {
  leisure: Palmtree,
  honeymoon: Heart,
  family: Users,
  adventure: Mountain,
  spiritual: Sparkles,
};
