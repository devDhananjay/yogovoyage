"use client";

import { siteIcons } from "@/components/IconBadge";
import AdminSelect from "./AdminSelect";

const iconOptions = Object.entries(siteIcons).map(([value, icon]) => ({
  value,
  label: value === "Palmtree" ? "Palm tree" : value.replace(/([a-z0-9])([A-Z])/g, "$1 $2"),
  icon,
}));

export default function AdminIconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const options = value && !Object.hasOwn(siteIcons, value)
    ? [{ value, label: value, icon: siteIcons.Sparkles }, ...iconOptions]
    : iconOptions;

  return <AdminSelect label="Icon" options={options} value={value || "Sparkles"} onChange={onChange} />;
}
