"use client";

import { useEffect, useState } from "react";

// useState that persists to localStorage.
// `hydrated` becomes true after the saved value has been read on the client, which lets
// components avoid flashing empty states (and avoids server/client hydration mismatches).
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(initialValue);
  const [hydrated, setHydrated] = useState(false);

  // Read once on mount.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw));
    } catch {
      // Corrupt JSON or storage blocked: fall back to the initial value.
    }
    setHydrated(true);
  }, [key]);

  // Write whenever the value changes (but only after the initial read).
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or unavailable: the app keeps working in memory.
    }
  }, [key, value, hydrated]);

  return [value, setValue, hydrated];
}
