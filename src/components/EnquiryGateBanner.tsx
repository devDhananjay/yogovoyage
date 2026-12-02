"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { hasGuestEnquiryDone } from "@/lib/guest-gate";

export default function EnquiryGateBanner({
  packageSlug,
}: {
  packageSlug: string;
}) {
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [guestOk, setGuestOk] = useState(false);

  useEffect(() => {
    setGuestOk(hasGuestEnquiryDone());
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setLoggedIn(Boolean(data?.user));
      })
      .catch(() => setLoggedIn(false))
      .finally(() => setReady(true));
  }, []);

  if (!ready || loggedIn || guestOk) return null;

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-stone-700">
      <p className="font-semibold text-foreground">
        Log in or fill the enquiry form to continue
      </p>
      <p className="mt-1 text-muted">
        Both options work — create an account, or send the form below so our
        team can assist you.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href={`/login?next=/packages/${packageSlug}`}
          className="rounded-full bg-brand px-3 py-1.5 text-xs font-semibold text-white"
        >
          Log in
        </Link>
        <a
          href="#enquiry-form"
          className="rounded-full border border-border bg-white px-3 py-1.5 text-xs font-semibold text-foreground"
        >
          Fill enquiry form
        </a>
      </div>
    </div>
  );
}
