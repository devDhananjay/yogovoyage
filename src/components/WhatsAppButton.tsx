"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { useAccessGate } from "./AccessGate";
import { useSiteSettings } from "./SiteSettingsProvider";

export default function WhatsAppButton() {
  const pathname = usePathname();
  const { whatsappLink } = useSiteSettings();
  const { requireAccess } = useAccessGate();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <button
      type="button"
      aria-label="Chat on WhatsApp"
      onClick={() =>
        requireAccess({ href: whatsappLink(), external: true })
      }
      className="fixed right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-[#087b52] text-white shadow-lg shadow-emerald-900/20 transition-colors hover:bg-[#086343] focus-visible:outline-accent"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
