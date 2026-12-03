"use client";

import { useSiteSettings } from "./SiteSettingsProvider";
import { Users } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const storageKey = "yogo-voyage-visitor-id";
const compactVisitors = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

function getVisitorId() {
  try {
    const existing = localStorage.getItem(storageKey);
    if (existing) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(storageKey, id);
    return id;
  } catch {
    return null;
  }
}

export default function VisitorCount({ show }: { show: boolean }) {
  const copy = useSiteSettings().home.editorial.visitor;
  const pathname = usePathname();
  const [total, setTotal] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const id = getVisitorId();
    const options = id ? {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    } : {};

    fetch("/api/visitors", { ...options, cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        if (!controller.signal.aborted && Number.isSafeInteger(data.total) && data.total >= 0) {
          setTotal(data.total);
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [pathname]);

  if (!show) return null;
  return (
    <output
      aria-label={copy.totalVisitorsLabel}
      className="mx-auto mt-5 flex w-fit max-w-full items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3.5 py-1.5 text-sm text-slate-100"
    >
      <Users className="size-4 shrink-0 text-accent-soft" aria-hidden="true" />
      <span>
        <strong className="font-semibold tabular-nums text-accent-soft">
          {total === null ? "…" : compactVisitors.format(total)}
        </strong>{" "}{copy.visitorsSoFar}
      </span>
    </output>
  );
}
