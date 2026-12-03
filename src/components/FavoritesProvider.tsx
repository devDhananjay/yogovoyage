"use client";

import { createContext, useContext, useMemo } from "react";

const FavoritesContext = createContext({
  signedIn: false,
  slugs: new Set<string>(),
});

export function FavoritesProvider({ signedIn, slugs, children }: {
  signedIn: boolean;
  slugs: string[];
  children: React.ReactNode;
}) {
  const value = useMemo(() => ({ signedIn, slugs: new Set(slugs) }), [signedIn, slugs]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  return useContext(FavoritesContext);
}
