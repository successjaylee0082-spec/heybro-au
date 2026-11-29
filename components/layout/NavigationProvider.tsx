"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useBookmarks } from "@/hooks/useBookmarks";
import {
  CITY_STORAGE_KEY,
  DEFAULT_CITY,
  isKnownCityId,
} from "@/lib/cities";
import { DEFAULT_VENUE_SORT, type VenueSortMode } from "@/lib/geo";
import type { CategoryId, CityId } from "@/types";

type NavigationContextValue = {
  city: CityId;
  setCity: (city: CityId) => void;
  category: CategoryId | "all";
  setCategory: (category: CategoryId | "all") => void;
  query: string;
  setQuery: (query: string) => void;
  sort: VenueSortMode;
  setSort: (sort: VenueSortMode) => void;
  savedIds: string[];
  bookmarksReady: boolean;
  toggleSaved: (id: string) => boolean;
  isSaved: (id: string) => boolean;
  toast: string | null;
  showToast: (message: string) => void;
};

const NavigationContext = createContext<NavigationContextValue | null>(null);

function readStoredCity(): CityId | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("city");
    if (isKnownCityId(fromQuery)) return fromQuery;
    const stored = window.localStorage.getItem(CITY_STORAGE_KEY);
    if (isKnownCityId(stored)) return stored;
  } catch {
    // ignore storage / URL access errors
  }
  return null;
}

function persistCity(city: CityId) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CITY_STORAGE_KEY, city);
  } catch {
    // ignore quota / private mode
  }
}

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [city, setCityState] = useState<CityId>(DEFAULT_CITY);
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<VenueSortMode>(DEFAULT_VENUE_SORT);
  const [toast, setToast] = useState<string | null>(null);
  const bookmarks = useBookmarks();

  useEffect(() => {
    const preferred = readStoredCity();
    if (preferred && preferred !== city) {
      setCityState(preferred);
    }
    // Hydrate once on mount from ?city= or localStorage.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCity = useCallback((next: CityId) => {
    setCityState(next);
    persistCity(next);
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(null), 2200);
  }, []);

  const value = useMemo<NavigationContextValue>(
    () => ({
      city,
      setCity,
      category,
      setCategory,
      query,
      setQuery,
      sort,
      setSort,
      savedIds: bookmarks.ids,
      bookmarksReady: bookmarks.ready,
      toggleSaved: bookmarks.toggle,
      isSaved: bookmarks.has,
      toast,
      showToast,
    }),
    [
      bookmarks.has,
      bookmarks.ids,
      bookmarks.ready,
      bookmarks.toggle,
      category,
      city,
      query,
      setCity,
      showToast,
      sort,
      toast,
    ],
  );

  return (
    <NavigationContext.Provider value={value}>
      {children}
      {toast ? (
        <div className="toast" role="status">
          {toast}
        </div>
      ) : null}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error("useNavigation must be used within NavigationProvider");
  }
  return context;
}
