"use client";

import Link from "next/link";
import {
  createContext,
  FormEvent,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
import { destinations } from "@/data/destinations";
import { isValidIndianMobile } from "@/lib/enquiry";
import {
  hasGuestEnquiryDone,
  markGuestEnquiryDone,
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
  refresh: () => Promise<void>;
};

const AccessGateContext = createContext<AccessGateContextValue | null>(null);

export function AccessGateProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [guestOk, setGuestOk] = useState(false);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [form, setForm] = useState({ name: "", phone: "", destination: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const refresh = useCallback(async () => {
    setGuestOk(hasGuestEnquiryDone());
    try {
      const res = await fetch("/api/auth/me");
      if (!res.ok) {
        setLoggedIn(false);
        return;
      }
      const data = (await res.json()) as { user?: unknown };
      setLoggedIn(Boolean(data.user));
    } catch {
      setLoggedIn(false);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh, pathname]);

  const allowed = loggedIn || guestOk;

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
      if (loggedIn || hasGuestEnquiryDone()) {
        setGuestOk(true);
        if (action) continuePending(action);
        return true;
      }
      setPending(action || null);
      setOpen(true);
      setError("");
      return false;
    },
    [loggedIn, continuePending],
  );

  async function onGuestSubmit(e: FormEvent) {
    e.preventDefault();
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
        body: JSON.stringify({
          ...form,
          silentClientNotify: true,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        whatsappUrl?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit. Please try again.");
        setSubmitting(false);
        return;
      }

      markGuestEnquiryDone();
      setGuestOk(true);
      setOpen(false);
      // Still open WhatsApp so team gets the lead on WA too
      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      }
      continuePending(pending);
      setPending(null);
      setForm({ name: "", phone: "", destination: "" });
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const value = useMemo(
    () => ({ ready, allowed, requireAccess, refresh }),
    [ready, allowed, requireAccess, refresh],
  );

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <AccessGateContext.Provider value={value}>
      {children}
      {open ? (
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
                href={`/login?next=${encodeURIComponent(pending?.href || pathname || "/")}`}
                className="inline-flex w-full items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white"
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
                <span>Name *</span>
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
                <span>Phone *</span>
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
                <span>Destination *</span>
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
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Saving..." : "Submit & continue"}
              </Button>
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
      refresh: async () => undefined,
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
