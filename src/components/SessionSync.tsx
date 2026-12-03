"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { sessionChangeKey } from "@/lib/auth-navigation";

export default function SessionSync({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();

  useEffect(() => {
    let pending: AbortController | undefined;

    async function checkOnResume() {
      if (document.visibilityState !== "visible") return;
      pending?.abort();
      pending = new AbortController();
      const { signal } = pending;
      try {
        const response = await fetch("/api/auth/me", { signal, cache: "no-store" });
        if (signal.aborted) return;
        if (response.status === (signedIn ? 401 : 200)) router.refresh();
      } catch {
        // Keep the current UI when the connection is unavailable.
      }
    }

    function onStorage(event: StorageEvent) {
      if (event.key === sessionChangeKey) router.refresh();
    }

    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) router.refresh();
    }

    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    document.addEventListener("visibilitychange", checkOnResume);
    return () => {
      pending?.abort();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
      document.removeEventListener("visibilitychange", checkOnResume);
    };
  }, [router, signedIn]);

  return null;
}
