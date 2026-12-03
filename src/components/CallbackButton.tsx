"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { CheckCircle2, MapPin, MessageCircle, Phone, UserRound, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCatalog } from "./SiteSettingsProvider";
import { isValidIndianMobile } from "@/lib/enquiry";
import { markGuestEnquiryDone } from "@/lib/guest-gate";
import Button from "./Button";
import type { EnquiryDelivery } from "@/lib/enquiry";

export default function CallbackButton() {
  const { destinations } = useCatalog();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", destination: "" });
  const [error, setError] = useState("");
  const [delivery, setDelivery] = useState<EnquiryDelivery>();
  const [submitting, setSubmitting] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [open]);

  if (pathname?.startsWith("/admin")) return null;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setDelivery(undefined);
    setError("");

    if (!form.name.trim() || form.name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!isValidIndianMobile(form.phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!form.destination) {
      setError("Please select a destination.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as EnquiryDelivery;
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit request. Please try again.");
        return;
      }

      setDelivery(data);
      if (data.emailSent) {
        markGuestEnquiryDone();
        setForm({ name: "", phone: "", destination: "" });
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setDelivery(undefined);
          setError("");
          setOpen(true);
        }}
        aria-label="Request a Call Back"
        className="fixed right-[4.5rem] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-brand-dark text-white shadow-lg shadow-navy/25 transition-colors hover:bg-brand focus-visible:outline-accent"
      >
        <Phone className="h-5 w-5" aria-hidden="true" />
      </button>

      {open ? (
        <dialog
          ref={dialog}
          aria-labelledby="callback-title"
          onClose={() => setOpen(false)}
          onCancel={(event) => {
            if (submitting) event.preventDefault();
          }}
          className="travel-panel fixed inset-x-0 top-auto bottom-4 mx-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto p-5 backdrop:bg-navy/60 sm:inset-y-0 sm:my-auto md:p-6"
        >
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 id="callback-title" className="text-xl text-brand">
                Request a Call Back
              </h2>
              {!delivery?.emailSent && <p className="mt-1 text-sm text-muted">
                Share name, phone and destination — we will ask for other
                details when we call.
              </p>}
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
              disabled={submitting}
              className="rounded-full bg-stone-100 p-2 text-stone-700 hover:bg-stone-200 disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {delivery?.emailSent ? (
            <div className="space-y-3">
              <p role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
                <CheckCircle2 size={18} className="shrink-0" aria-hidden="true" /> Your callback request was emailed to our team.
              </p>
              {delivery.whatsappUrl && <p className="text-sm text-muted">Would you also like to message us on WhatsApp?</p>}
              <div className="flex flex-wrap gap-2">
                {delivery.whatsappUrl && <WhatsAppLink href={delivery.whatsappUrl} />}
                <Button type="button" variant="outline" onClick={() => dialog.current?.close()}>Done</Button>
              </div>
            </div>
          ) : <form onSubmit={onSubmit} className="space-y-3" noValidate>
            <label className="form-field">
              <span><UserRound aria-hidden="true" />Name *</span>
              <input
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                className="form-control"
                placeholder="Your full name"
                autoComplete="name"
              />
            </label>
            <label className="form-field">
              <span><Phone aria-hidden="true" />Phone *</span>
              <input
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
                className="form-control"
                placeholder="10-digit mobile"
                inputMode="numeric"
                autoComplete="tel"
              />
            </label>
            <label className="form-field">
              <span><MapPin aria-hidden="true" />Destination *</span>
              <select
                value={form.destination}
                onChange={(e) =>
                  setForm((f) => ({ ...f, destination: e.target.value }))
                }
                className="form-control"
              >
                <option value="">Select destination</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            </label>

            {error ? (
              <p className="text-sm text-red-600" role="alert">
                {error}
              </p>
            ) : null}
            {delivery && (
              <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
                <p role="status">We couldn’t email your request. Try again or send it via WhatsApp.</p>
                {delivery.whatsappUrl && <WhatsAppLink href={delivery.whatsappUrl} />}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              <Phone size={16} aria-hidden="true" />
              {submitting ? "Sending..." : delivery ? "Retry email" : "Request Call Back"}
            </Button>
          </form>}
        </dialog>
      ) : null}
    </>
  );
}

function WhatsAppLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={markGuestEnquiryDone}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[1.25rem] bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
    >
      <MessageCircle size={17} aria-hidden="true" /> Open WhatsApp
    </a>
  );
}
