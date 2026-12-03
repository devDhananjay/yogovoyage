import {
  Award,
  Camera,
  CreditCard,
  FileText,
  MapPin,
  Mountain,
  Palmtree,
  Route,
  Shield,
  BadgeIndianRupee,
  Briefcase,
  Car,
  CheckCircle2,
  Globe,
  Headset,
  Heart,
  Hotel,
  Map,
  Plane,
  Sparkles,
  Users,
} from "lucide-react";

export const siteIcons = {
  Camera, CreditCard, FileText, MapPin, Mountain, Palmtree, Route, Shield,
  Map,
  Globe,
  Heart,
  Users,
  Briefcase,
  Hotel,
  Plane,
  Car,
  BadgeIndianRupee,
  Sparkles,
  Award,
  Headset,
  CheckCircle2,
};

export default function IconBadge({
  name,
  className = "h-6 w-6",
}: {
  name: string;
  className?: string;
}) {
  const Icon = Object.hasOwn(siteIcons, name) ? siteIcons[name as keyof typeof siteIcons] : Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
