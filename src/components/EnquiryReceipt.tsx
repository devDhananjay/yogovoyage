"use client";

import type { EnquiryDelivery } from "@/lib/enquiry";

export default function EnquiryReceipt({ delivery, sentMessage, onSend }: {
  delivery: EnquiryDelivery;
  sentMessage: string;
  onSend: () => void;
}) {
  const sent = delivery.emailSent || delivery.whatsappApiSent;
  return (
    <div className={`mt-3 rounded-xl border p-3 text-sm ${sent ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-950"}`}>
      <p role="status">
        {sent ? sentMessage : "Your details are ready. Choose WhatsApp or email to send them to our team."}
      </p>
      {!sent && (
        <div className="mt-2 flex flex-wrap gap-3 font-semibold">
          {delivery.whatsappUrl && (
            <a className="underline underline-offset-2" href={delivery.whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={onSend}>Send via WhatsApp</a>
          )}
          {delivery.mailtoUrl && (
            <a className="underline underline-offset-2" href={delivery.mailtoUrl} onClick={onSend}>Send via email</a>
          )}
        </div>
      )}
    </div>
  );
}
