"use client";

import { FileText, MessageCircle } from "lucide-react";
import { GatedButton } from "./AccessGate";
import { useSiteSettings } from "./SiteSettingsProvider";

export default function PackageEnquireActions({
  formHref,
  whatsappHref,
}: {
  formHref: string;
  whatsappHref: string;
}) {
  const copy = useSiteSettings().home.editorial.packageDetail;
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      <GatedButton href={formHref} variant="accent">
        <FileText size={17} aria-hidden="true" />{copy.quoteButton}
      </GatedButton>
      <GatedButton
        href={whatsappHref}
        external
        variant="outline"
        className="border-white/40 bg-white/10 text-white hover:bg-white hover:text-foreground"
      >
        <MessageCircle size={17} aria-hidden="true" />{copy.whatsappButton}
      </GatedButton>
    </div>
  );
}
