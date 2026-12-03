"use client";

import { FormEvent, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { BedDouble, CalendarDays, Mail, MapPin, MessageCircle, Phone, UserRound, Users } from "lucide-react";
import { useCatalog, useSiteSettings } from "./SiteSettingsProvider";
import {
  isValidEmail,
  isValidIndianMobile,
  todayISODate,
} from "@/lib/enquiry";
import { markGuestEnquiryDone } from "@/lib/guest-gate";
import Button from "./Button";
import EnquiryReceipt from "./EnquiryReceipt";
import type { EnquiryDelivery } from "@/lib/enquiry";

type ContactFormProps = {
  packageName?: string;
};

export default function ContactForm({ packageName }: ContactFormProps) {
  const copy = useSiteSettings().home.editorial.contactForm;
  const { destinations, packages } = useCatalog();
  const searchParams = useSearchParams();
  const packageFromQuery = searchParams.get("package");
  const requestedHotel = searchParams.get("hotel")?.trim().slice(0, 200);
  const routeFromQuery = searchParams.get("route");
  const tripFromQuery = searchParams.get("trip");
  const cabinFromQuery = searchParams.get("cabin");
  const destSlugFromQuery = searchParams.get("destination");
  const dateFromQuery = searchParams.get("date");
  const travellersFromQuery = searchParams.get("travellers");
  const fromFromQuery = searchParams.get("from");
  const intentFromQuery = searchParams.get("intent");
  const dayFromQuery = searchParams.get("day");
  const minDate = todayISODate();

  const matchedPackage = useMemo(() => {
    if (packageName) {
      return packages.find((p) => p.name === packageName);
    }
    if (!packageFromQuery) return undefined;
    return packages.find((p) => p.slug === packageFromQuery);
  }, [packageName, packageFromQuery, packages]);

  const prefilledPackage = matchedPackage?.name || packageName || "";

  const destinationFromQuery = useMemo(() => {
    if (matchedPackage?.destination) return matchedPackage.destination;
    if (!destSlugFromQuery) return "";
    return (
      destinations.find((d) => d.slug === destSlugFromQuery)?.name ||
      "Other"
    );
  }, [matchedPackage, destSlugFromQuery, destinations]);

  const multiCityMessage = useMemo(() => {
    if (!routeFromQuery && tripFromQuery !== "multicity") return "";
    const bits = [
      "Hi, I want a Multi City holiday quote.",
      fromFromQuery ? `Starting from: ${fromFromQuery}` : "",
      routeFromQuery ? `Route: ${routeFromQuery}` : "",
      cabinFromQuery ? `Cabin: ${cabinFromQuery}` : "",
      "Please share hotels, flights and a custom itinerary.",
    ].filter(Boolean);
    return bits.join("\n");
  }, [routeFromQuery, tripFromQuery, fromFromQuery, cabinFromQuery]);

  const intentMessage = useMemo(() => {
    if (intentFromQuery === "edit-itinerary") {
      return `I would like to edit the day-by-day itinerary${
        dayFromQuery ? ` for Day ${dayFromQuery}` : ""
      }${prefilledPackage ? ` of "${prefilledPackage}"` : ""}.`;
    }
    if (intentFromQuery === "visa") {
      return "I need visa assistance for my upcoming trip.";
    }
    return "";
  }, [intentFromQuery, dayFromQuery, prefilledPackage]);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    destination: destinationFromQuery || "",
    travelDate: dateFromQuery || "",
    travellers: travellersFromQuery || "2",
    message: intentMessage
      ? intentMessage
      : multiCityMessage
        ? multiCityMessage
        : prefilledPackage
          ? `I am interested in the "${prefilledPackage}" package.`
          : "",
  });
  const [error, setError] = useState("");
  const [delivery, setDelivery] = useState<EnquiryDelivery>();
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    if (!form.name.trim() || form.name.trim().length < 2) {
      return "Please enter your full name.";
    }
    if (!isValidIndianMobile(form.phone)) {
      return "Please enter a valid 10-digit Indian mobile number.";
    }
    if (!isValidEmail(form.email)) {
      return "Please enter a valid email address.";
    }
    if (!form.destination) {
      return "Please select a destination.";
    }
    if (!form.travelDate) {
      return "Please select your travel date.";
    }
    if (form.travelDate < minDate) {
      return "Travel date cannot be in the past.";
    }
    const travellers = Number(form.travellers);
    if (!Number.isInteger(travellers) || travellers < 1 || travellers > 50) {
      return "Travellers should be between 1 and 50.";
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      return "Please share a short message (at least 10 characters).";
    }
    return "";
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setDelivery(undefined);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          destination: form.destination,
          travelDate: form.travelDate,
          travellers: form.travellers,
          message: form.message,
          packageName: prefilledPackage || undefined,
          hotelName: requestedHotel,
        }),
      });
      const data = (await res.json()) as EnquiryDelivery;
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit enquiry. Please try again.");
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
        email: "",
        destination: matchedPackage?.destination || "",
        travelDate: "",
        travellers: "2",
        message: prefilledPackage
          ? `I am interested in the "${prefilledPackage}" package.`
          : "",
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
      className="travel-panel p-5 sm:p-6 xl:p-8"
      noValidate
    >
      <h2 className="text-2xl text-navy">{copy.headingSendAnEnquiry}</h2>
      <p className="mt-2 text-base text-muted">
        {copy.textShareYourTripDetailsSo}
      </p>

      {requestedHotel && <p className="mt-3 flex items-start gap-2 rounded-xl bg-brand-soft px-3 py-2 text-sm text-navy"><BedDouble size={16} className="mt-0.5 shrink-0 text-brand" aria-hidden="true" /><span>Requested hotel: <strong>{requestedHotel}</strong></span></p>}
      <div className="mt-5 grid items-start gap-4 sm:grid-cols-2">
        <label className="form-field">
          <span><UserRound aria-hidden="true" />{copy.labelName}</span>
          <input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="form-control"
            placeholder={copy.placeholderYourFullName}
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
        <label className="form-field sm:col-span-2">
          <span><Mail aria-hidden="true" />{copy.labelEmail}</span>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="form-control"
            placeholder={copy.placeholderYouExampleCom}
            autoComplete="email"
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
            {matchedPackage?.destination && !destinations.some((item) => item.name === matchedPackage.destination) && matchedPackage.destination !== "Other" && (
              <option value={matchedPackage.destination}>{matchedPackage.destination}</option>
            )}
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
          <span><Users aria-hidden="true" />{copy.labelTravellers}</span>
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
        <label className="form-field form-field-tall sm:col-span-2">
          <span><MessageCircle aria-hidden="true" />{copy.labelMessage}</span>
          <textarea
            rows={4}
            value={form.message}
            onChange={(e) =>
              setForm((f) => ({ ...f, message: e.target.value }))
            }
            className="form-control"
            placeholder={copy.placeholderTellUsAboutYour}
          />
        </label>
      </div>

      {error ? (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      ) : null}
      {delivery && <EnquiryReceipt delivery={delivery} sentMessage="Your enquiry was sent." onSend={markGuestEnquiryDone} />}

      <Button
        type="submit"
        className="mt-5 w-full"
        size="lg"
        disabled={submitting}
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        {submitting ? copy.sendingButton : copy.submitButton}
      </Button>
    </form>
  );
}
