"use client";

import { GatedButton } from "./AccessGate";

export default function PackageEnquireActions({
  packageName,
  whatsappHref,
  compact = false,
}: {
  packageName: string;
  whatsappHref: string;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <GatedButton href="#enquiry-form" className="w-full">
        Book / Enquire Now
      </GatedButton>
    );
  }

  return (
    <div className="mt-8 flex flex-wrap gap-3">
      <GatedButton href="#enquiry" size="lg" variant="accent">
        Book / Enquire Now
      </GatedButton>
      <GatedButton
        href={whatsappHref}
        external
        size="lg"
        variant="outline"
        className="border-white/40 bg-white/10 text-white hover:bg-white hover:text-foreground"
      >
        WhatsApp Enquire
      </GatedButton>
      <span className="sr-only">Enquire about {packageName}</span>
    </div>
  );
}
