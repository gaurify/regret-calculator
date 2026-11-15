import { useEffect, useState } from "react";

function isCompatibleType<T>(candidate: unknown, fallback: T): candidate is T {
  if (candidate === null || candidate === undefined) return false;
  if (Array.isArray(fallback)) return Array.isArray(candidate);
  if (typeof fallback === "object") {
    return typeof candidate === "object" && !Array.isArray(candidate);
  }
  return typeof candidate === typeof fallback;
}

export function useLocalStorageState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return initialValue;
      const parsed: unknown = JSON.parse(raw);
      return isCompatibleType(parsed, initialValue) ? parsed : initialValue;
    } catch {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Storage access is blocked (e.g., private browsing restriction).
      }
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota exceeded or restricted storage errors so UI remains functional.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
