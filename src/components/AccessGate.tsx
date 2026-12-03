"use client";

import Link from "next/link";
import {
  createContext,
  FormEvent,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, MapPin, MessageCircle, Phone, UserRound, X } from "lucide-react";
import { useCatalog } from "./SiteSettingsProvider";
import { isValidIndianMobile, type EnquiryDelivery } from "@/lib/enquiry";
import EnquiryReceipt from "./EnquiryReceipt";
import {
  hasGuestEnquiryDone,
  markGuestEnquiryDone,
  subscribeToGuestEnquiry,
} from "@/lib/guest-gate";
import Button from "./Button";

type PendingAction = {
  href?: string;
  external?: boolean;
  onAllowed?: () => void;
};

type AccessGateContextValue = {
  ready: boolean;
  allowed: boolean;
  requireAccess: (action?: PendingAction) => boolean;
};

const AccessGateContext = createContext<AccessGateContextValue | null>(null);

export function AccessGateProvider({ children, signedIn }: { children: React.ReactNode; signedIn: boolean }) {
  const { destinations } = useCatalog();
  const pathname = usePathname();
  const router = useRouter();
  const guestOk = useSyncExternalStore(subscribeToGuestEnquiry, hasGuestEnquiryDone, () => null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", destination: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [delivery, setDelivery] = useState<EnquiryDelivery>();

  const ready = signedIn || guestOk !== null;
  const allowed = signedIn || guestOk === true;

  const continuePending = useCallback(
    (action: PendingAction | null) => {
      if (!action) return;
      if (action.onAllowed) action.onAllowed();
      if (action.href) {
        if (action.external) {
          window.open(action.href, "_blank", "noopener,noreferrer");
        } else {
          router.push(action.href);
        }
      }
    },
    [router],
  );

  const requireAccess = useCallback(
    (action?: PendingAction) => {
      if (signedIn || hasGuestEnquiryDone()) {
        if (action) continuePending(action);
        return true;
      }
      setPending(action || null);
      setOpen(true);
      setError("");
      setDelivery(undefined);
      return false;
    },
    [signedIn, continuePending],
  );

  function finishGuestRequest(resume: boolean) {
    markGuestEnquiryDone();
    setOpen(false);
    if (resume) continuePending(pending);
    setPending(null);
    setDelivery(undefined);
    setForm({ name: "", phone: "", destination: "" });
  }

  async function onGuestSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setDelivery(undefined);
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
        body: JSON.stringify({ ...form, source: "guest-access" }),
      });
      const data = (await res.json()) as EnquiryDelivery;
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit. Please try again.");
        setSubmitting(false);
        return;
      }

      const sent = data.emailSent || data.whatsappApiSent;
      if (sent && !pending?.external) {
        finishGuestRequest(true);
      } else {
        setDelivery(data);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const value = useMemo(
    () => ({ ready, allowed, requireAccess }),
    [ready, allowed, requireAccess],
  );

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <AccessGateContext.Provider value={value}>
      {children}
      {open && !signedIn ? (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-stone-950/55 p-4 sm:items-center">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="access-gate-title"
            className="w-full max-w-md rounded-3xl border border-border bg-white p-5 shadow-2xl md:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 id="access-gate-title" className="text-xl text-brand">
                  Continue with login or form
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Both options work — log in to your account, or share Name,
                  Phone and Destination to continue.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => {
                  setOpen(false);
                  setPending(null);
                }}
                className="rounded-full bg-stone-100 p-2 text-stone-700 hover:bg-stone-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4">
              <Link
                href={`/login?next=${encodeURIComponent((pending?.external ? pathname : pending?.href) || pathname || "/")}`}
            className="inline-flex w-full items-center justify-center rounded-[1.25rem] bg-brand px-4 py-3 text-sm font-semibold text-white"
                onClick={() => setOpen(false)}
              >
                Log in to continue
              </Link>
              <p className="my-3 text-center text-xs uppercase tracking-wide text-muted">
                or fill this form
              </p>
            </div>

            <form onSubmit={onGuestSubmit} className="space-y-3" noValidate>
              <label className="form-field">
                <span><UserRound aria-hidden="true" />Name *</span>
                <input
                  className="form-control"
                  value={form.name}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, name: e.target.value }))
                  }
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </label>
              <label className="form-field">
                <span><Phone aria-hidden="true" />Phone *</span>
                <input
                  className="form-control"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  placeholder="10-digit mobile"
                  inputMode="numeric"
                  autoComplete="tel"
                />
              </label>
              <label className="form-field">
                <span><MapPin aria-hidden="true" />Destination *</span>
                <select
                  className="form-control"
                  value={form.destination}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, destination: e.target.value }))
                  }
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
                <EnquiryReceipt delivery={delivery} sentMessage="Your details were sent."
                  onSend={() => finishGuestRequest(!pending?.external)} />
              )}
              {delivery && (delivery.emailSent || delivery.whatsappApiSent) ? (
                <Button type="button" className="w-full" onClick={() => finishGuestRequest(true)}><MessageCircle size={16} aria-hidden="true" />Continue to WhatsApp</Button>
              ) : (
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Saving..." : "Submit & continue"}
                  <ArrowRight size={16} aria-hidden="true" />
                </Button>
              )}
            </form>
          </div>
        </div>
      ) : null}
    </AccessGateContext.Provider>
  );
}

export function useAccessGate() {
  const ctx = useContext(AccessGateContext);
  if (!ctx) {
    return {
      ready: true,
      allowed: true,
      requireAccess: (action?: PendingAction) => {
        if (action?.onAllowed) action.onAllowed();
        if (action?.href && typeof window !== "undefined") {
          if (action.external) {
            window.open(action.href, "_blank", "noopener,noreferrer");
          } else {
            window.location.href = action.href;
          }
        }
        return true;
      },
    } satisfies AccessGateContextValue;
  }
  return ctx;
}

export function GatedButton({
  href,
  external,
  children,
  className,
  variant = "primary",
  size = "md",
  type = "button",
}: {
  href?: string;
  external?: boolean;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "accent";
  size?: "sm" | "md" | "lg";
  type?: "button" | "submit";
}) {
  const { requireAccess } = useAccessGate();
  return (
    <Button
      type={type}
      variant={variant}
      size={size}
      className={className}
      onClick={() => requireAccess({ href, external })}
    >
      {children}
    </Button>
  );
}
