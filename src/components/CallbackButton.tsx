"use client";

import { FormEvent, useState } from "react";
import { Phone, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { destinations } from "@/data/destinations";
import { isValidIndianMobile } from "@/lib/enquiry";
import { markGuestEnquiryDone } from "@/lib/guest-gate";
import { useAccessGate } from "./AccessGate";
import Button from "./Button";

export default function CallbackButton() {
  const pathname = usePathname();
  const { refresh } = useAccessGate();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", destination: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (pathname?.startsWith("/admin")) return null;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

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
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        whatsappUrl?: string;
        mailtoUrl?: string;
        emailSent?: boolean;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit request. Please try again.");
        setSubmitting(false);
        return;
      }

      markGuestEnquiryDone();
      await refresh();
      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
      if (!data.emailSent && data.mailtoUrl) {
        window.open(data.mailtoUrl, "_blank", "noopener,noreferrer");
      }

      setSuccess(
        data.emailSent
          ? "Request emailed to our team. We will call you back shortly."
          : "Request sent. Confirm WhatsApp/Email so we can call you back shortly.",
      );
      setForm({ name: "", phone: "", destination: "" });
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
        onClick={() => setOpen(true)}
        className="fixed bottom-5 left-5 z-50 inline-flex items-center gap-2 rounded-full bg-brand px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:scale-105 hover:bg-brand-dark"
      >
        <Phone className="h-5 w-5" />
        <span className="hidden sm:inline">Request a Call Back</span>
      </button>

      {open ? (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-stone-950/50 p-4 sm:items-center">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="callback-title"
            className="w-full max-w-md rounded-3xl border border-border bg-white p-5 shadow-2xl md:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 id="callback-title" className="text-xl text-brand">
                  Request a Call Back
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Share name, phone and destination — we will ask for other
                  details when we call.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="rounded-full bg-stone-100 p-2 text-stone-700 hover:bg-stone-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={onSubmit} className="space-y-3" noValidate>
              <label className="form-field">
                <span>Name *</span>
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
                <span>Phone *</span>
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
                <span>Destination *</span>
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
              {success ? (
                <p className="text-sm text-green-700" role="status">
                  {success}
                </p>
              ) : null}

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Sending..." : "Request Call Back"}
              </Button>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
