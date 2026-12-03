"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export default function MainShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isAdmin = pathname?.startsWith("/admin");

  return (
    <main
      className={cn(
        "flex-1",
        !isHome && !isAdmin && "pt-[var(--site-header-height)]",
      )}
    >
      {children}
    </main>
  );
}
