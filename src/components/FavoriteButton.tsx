"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useFavorites } from "./FavoritesProvider";

export default function FavoriteButton({
  packageId,
  packageSlug,
  className,
}: {
  packageId?: string;
  packageSlug: string;
  className?: string;
}) {
  const router = useRouter();
  const favorites = useFavorites();
  const [busy, startTransition] = useTransition();
  const [saved, updateSaved] = useOptimistic(favorites.slugs.has(packageSlug));
  const [error, setError] = useState("");

  function signIn() {
    const current = window.location.pathname + window.location.search + window.location.hash;
    router.push(`/login?next=${encodeURIComponent(current)}`);
  }

  function toggle() {
    if (busy) return;
    if (!favorites.signedIn) {
      signIn();
      return;
    }

    setError("");
    const endpoint = saved
      ? `/api/account/favorites?${new URLSearchParams({ packageSlug })}`
      : "/api/account/favorites";
    startTransition(async () => {
      updateSaved(!saved);
      try {
        const response = await fetch(endpoint, saved ? { method: "DELETE" } : {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ packageId, packageSlug }),
        });
        if (response.status === 401) {
          signIn();
          return;
        }
        if (!response.ok) throw new Error();
        router.refresh();
      } catch {
        setError("Could not update favourites. Please try again.");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={toggle}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-brand hover:text-brand disabled:opacity-60",
          saved && "border-brand bg-brand-soft text-brand",
          className,
        )}
        aria-label={saved ? "Remove from favourites" : "Save to favourites"}
        aria-pressed={saved}
      >
        <Heart className={cn("h-3.5 w-3.5", saved && "fill-brand")} aria-hidden="true" />
        {saved ? "Saved" : "Favourite"}
      </button>
      {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </>
  );
}
