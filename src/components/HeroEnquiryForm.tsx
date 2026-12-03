"use client";

import { FormEvent, useState } from "react";
import { CalendarDays, IndianRupee, MapPin, MessageCircle, Phone, UserRound, Users } from "lucide-react";
import { budgetOptions } from "@/data/company";
import { useCatalog, useSiteSettings } from "./SiteSettingsProvider";
import {
  isValidIndianMobile,
  todayISODate,
} from "@/lib/enquiry";
import { markGuestEnquiryDone } from "@/lib/guest-gate";
import Button from "./Button";
import EnquiryReceipt from "./EnquiryReceipt";
import type { EnquiryDelivery } from "@/lib/enquiry";

export default function HeroEnquiryForm({ className }: { className?: string }) {
  const copy = useSiteSettings().home.editorial.homeEnquiry;
  const { destinations } = useCatalog();
  const minDate = todayISODate();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    destination: "",
    travelDate: "",
    travellers: "2",
    budget: "",
  });
  const [error, setError] = useState("");
  const [delivery, setDelivery] = useState<EnquiryDelivery>();
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setDelivery(undefined);
    setError("");

    if (!form.name.trim() || form.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!isValidIndianMobile(form.phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!form.destination || !form.travelDate || !form.budget) {
      setError("Please fill destination, travel date and budget.");
      return;
    }
    if (form.travelDate < minDate) {
      setError("Travel date cannot be in the past.");
      return;
    }

    const travellers = Number(form.travellers);
    if (!Number.isInteger(travellers) || travellers < 1 || travellers > 50) {
      setError("Number of travellers should be between 1 and 50.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          destination: form.destination,
          travelDate: form.travelDate,
          travellers: form.travellers,
          budget: form.budget,
        }),
      });
      const data = (await res.json()) as EnquiryDelivery;
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit. Please try again.");
        setSubmitting(false);
        return;
      }

      const sent = data.emailSent || data.whatsappApiSent;
      if (sent) markGuestEnquiryDone();
      setDelivery(data);
      if (!sent) return;
      setForm({
        name: "",
        phone: "",
        destination: "",
        travelDate: "",
        travellers: "2",
        budget: "",
      });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className={`rounded-3xl border border-border bg-white p-5 shadow-[0_20px_60px_rgba(26,71,137,0.12)] md:p-8 ${className || ""}`}
      noValidate
    >
      <h2 className="text-2xl text-brand md:text-3xl">{copy.headingPlanYourTrip}</h2>
      <p className="mt-2 text-sm text-muted md:text-base">
        {copy.textShareAFewDetailsWell}
      </p>

      <div className="mt-5 grid items-start gap-3 sm:grid-cols-2">
        <label className="form-field">
          <span><UserRound aria-hidden="true" />{copy.labelYourName}</span>
          <input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="form-control"
            placeholder={copy.placeholderFullName}
            autoComplete="name"
          />
        </label>

        <label className="form-field">
          <span><Phone aria-hidden="true" />{copy.labelPhone}</span>
          <input
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className="form-control"
            placeholder={copy.placeholder10DigitMobile}
            inputMode="numeric"
            autoComplete="tel"
          />
        </label>

        <label className="form-field">
          <span><MapPin aria-hidden="true" />{copy.labelDestination}</span>
          <select
            value={form.destination}
            onChange={(e) =>
              setForm((f) => ({ ...f, destination: e.target.value }))
            }
            className="form-control"
          >
            <option value="">{copy.optionSelectDestination}</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
            <option value="Other">{copy.optionOther}</option>
          </select>
        </label>

        <label className="form-field">
          <span><CalendarDays aria-hidden="true" />{copy.labelTravelDate}</span>
          <input
            type="date"
            min={minDate}
            value={form.travelDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, travelDate: e.target.value }))
            }
            className="form-control"
          />
        </label>

        <label className="form-field">
          <span><Users aria-hidden="true" />{copy.labelNumberOfTravellers}</span>
          <input
            type="number"
            min={1}
            max={50}
            value={form.travellers}
            onChange={(e) =>
              setForm((f) => ({ ...f, travellers: e.target.value }))
            }
            className="form-control"
          />
        </label>

        <label className="form-field">
          <span><IndianRupee aria-hidden="true" />{copy.labelBudget}</span>
          <select
            value={form.budget}
            onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
            className="form-control"
          >
            <option value="">{copy.optionSelectBudget}</option>
            {budgetOptions.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error ? (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      {delivery && <EnquiryReceipt delivery={delivery} sentMessage="Your quote request was sent." onSend={markGuestEnquiryDone} />}

      <Button
        type="submit"
        className="mt-4 w-full"
        size="lg"
        disabled={submitting}
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        {submitting ? copy.sendingButton : copy.submitButton}
      </Button>
    </form>
  );
}
