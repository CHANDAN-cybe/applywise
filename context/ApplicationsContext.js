"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import useLocalStorage from "@/hooks/useLocalStorage";
import { STORAGE_KEYS } from "@/lib/constants";
import { buildSampleApplications } from "@/lib/sampleData";
import { generateId } from "@/lib/utils";

const ApplicationsContext = createContext(null);

// Holds every tracked application and exposes full CRUD to the component tree,
// so pages and components never need to pass this data down through props.
export function ApplicationsProvider({ children }) {
  const [applications, setApplications, hydrated] = useLocalStorage(STORAGE_KEYS.applications, []);

  // CREATE
  const addApplication = useCallback(
    (data) => {
      const now = new Date().toISOString();
      const application = { ...data, id: generateId(), createdAt: now, updatedAt: now };
      setApplications((prev) => [application, ...prev]);
      return application;
    },
    [setApplications]
  );

  // UPDATE (partial)
  const updateApplication = useCallback(
    (id, changes) => {
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? { ...app, ...changes, updatedAt: new Date().toISOString() } : app))
      );
    },
    [setApplications]
  );

  // DELETE
  const deleteApplication = useCallback(
    (id) => {
      setApplications((prev) => prev.filter((app) => app.id !== id));
    },
    [setApplications]
  );

  const loadSamples = useCallback(() => {
    setApplications((prev) => [...buildSampleApplications(), ...prev]);
  }, [setApplications]);

  const clearAll = useCallback(() => setApplications([]), [setApplications]);

  const getApplication = useCallback((id) => applications.find((app) => app.id === id), [applications]);

  // Derived numbers for the dashboard.
  const stats = useMemo(() => {
    const byStatus = { wishlist: 0, applied: 0, interview: 0, offer: 0, rejected: 0 };
    applications.forEach((app) => {
      if (byStatus[app.status] !== undefined) byStatus[app.status] += 1;
    });
    const submitted = applications.length - byStatus.wishlist;
    const responses = byStatus.interview + byStatus.offer + byStatus.rejected;
    return {
      total: applications.length,
      byStatus,
      submitted,
      responseRate: submitted > 0 ? Math.round((responses / submitted) * 100) : 0,
    };
  }, [applications]);

  const value = useMemo(
    () => ({
      applications,
      hydrated,
      stats,
      addApplication,
      updateApplication,
      deleteApplication,
      getApplication,
      loadSamples,
      clearAll,
    }),
    [applications, hydrated, stats, addApplication, updateApplication, deleteApplication, getApplication, loadSamples, clearAll]
  );

  return <ApplicationsContext.Provider value={value}>{children}</ApplicationsContext.Provider>;
}

export function useApplications() {
  const ctx = useContext(ApplicationsContext);
  if (!ctx) throw new Error("useApplications must be used inside <ApplicationsProvider>");
  return ctx;
}
