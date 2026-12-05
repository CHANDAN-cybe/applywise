"use client";

import { useCallback, useState } from "react";

// Client-side wrapper around our own /api/ai route (the Gemini key never leaves the server).
// Usage: const { run, loading, error } = useAI();  const result = await run("match", { ... });
export default function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = useCallback(async (action, payload = {}) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...payload }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      return data.result;
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => setError(""), []);

  return { run, loading, error, reset };
}
