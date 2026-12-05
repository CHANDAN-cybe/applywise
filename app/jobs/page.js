"use client";

import { useCallback, useEffect, useState } from "react";
import JobCard from "@/components/jobs/JobCard";
import PageHeader from "@/components/layout/PageHeader";
import { SelectField } from "@/components/ui/Field";
import { EmptyState, ErrorState, SkeletonCards } from "@/components/ui/StateViews";
import { useApplications } from "@/context/ApplicationsContext";
import { useToast } from "@/context/ToastContext";
import { JOB_CATEGORIES } from "@/lib/constants";
import { normaliseJobType } from "@/lib/utils";

export default function JobsPage() {
  const { applications, addApplication } = useApplications();
  const { showToast } = useToast();

  const [category, setCategory] = useState("software-dev");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Debounce the search box so we don't re-filter on every keystroke.
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  // Fetch from our own API route (which proxies and caches Remotive).
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    const params = new URLSearchParams({ category, search: debouncedSearch, limit: "24" });
    fetch(`/api/jobs?${params}`, { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
        setJobs(data.jobs);
        setTotal(data.total);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message || "Could not load jobs.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [category, debouncedSearch, reloadKey]);

  const isTracked = useCallback((job) => applications.some((a) => a.jobUrl === job.url), [applications]);

  // CREATE: turn an API job into a tracked application (status "wishlist").
  const handleTrack = (job) => {
    addApplication({
      company: job.company,
      role: job.title,
      location: job.location,
      jobType: normaliseJobType(job.jobType),
      salary: job.salary,
      status: "wishlist",
      appliedDate: "",
      jobUrl: job.url,
      skills: job.tags,
      jobDescription: job.description,
      notes: "",
      source: "Remotive",
    });
    showToast(`Saved ${job.title} to your wishlist`);
  };

  return (
    <>
      <PageHeader title="Find remote jobs" description="Live listings from Remotive. Save a role to your wishlist, then let AI help you apply." />

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label htmlFor="job-search" className="mb-1 block text-sm font-medium text-slate-700">
            Search
          </label>
          <input
            id="job-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="e.g. React, Python, design system…"
            className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
        </div>
        <SelectField label="Category" name="category" value={category} onChange={(e) => setCategory(e.target.value)} options={JOB_CATEGORIES} />
      </div>

      {loading && <SkeletonCards />}

      {!loading && error && <ErrorState message={error} onRetry={() => setReloadKey((k) => k + 1)} />}

      {!loading && !error && jobs.length === 0 && (
        <EmptyState icon="🔍" title="No jobs found" description="Try a broader search term or another category." />
      )}

      {!loading && !error && jobs.length > 0 && (
        <>
          <p className="mb-3 text-sm text-slate-500">
            Showing {jobs.length} of {total} jobs
          </p>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} tracked={isTracked(job)} onTrack={handleTrack} />
            ))}
          </div>
        </>
      )}

      <p className="mt-8 text-center text-xs text-slate-400">
        Job data provided by{" "}
        <a href="https://remotive.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-slate-600">
          Remotive
        </a>
        . Listings link back to the original posting.
      </p>
    </>
  );
}
