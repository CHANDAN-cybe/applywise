"use client";

import { useMemo, useState } from "react";
import ApplicationCard from "@/components/applications/ApplicationCard";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/StateViews";
import Button from "@/components/ui/Button";
import { useApplications } from "@/context/ApplicationsContext";
import { useToast } from "@/context/ToastContext";
import { STATUSES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const SORTS = [
  { value: "recent", label: "Recently updated" },
  { value: "company", label: "Company A–Z" },
  { value: "applied", label: "Applied date" },
];

export default function ApplicationList() {
  const { applications, stats, updateApplication, deleteApplication, loadSamples } = useApplications();
  const { showToast } = useToast();

  // UI state lives locally; the data itself comes from Context.
  const [statusFilter, setStatusFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [pendingDelete, setPendingDelete] = useState(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = applications.filter((app) => {
      if (statusFilter !== "all" && app.status !== statusFilter) return false;
      if (!q) return true;
      return [app.company, app.role, app.location, (app.skills || []).join(" ")].join(" ").toLowerCase().includes(q);
    });

    return [...filtered].sort((a, b) => {
      if (sort === "company") return a.company.localeCompare(b.company);
      if (sort === "applied") return (b.appliedDate || "").localeCompare(a.appliedDate || "");
      return (b.updatedAt || "").localeCompare(a.updatedAt || "");
    });
  }, [applications, statusFilter, query, sort]);

  const handleStatusChange = (id, status) => {
    const changes = { status };
    const app = applications.find((a) => a.id === id);
    // Moving out of the wishlist? Stamp today's date if no applied date exists yet.
    if (status !== "wishlist" && app && !app.appliedDate) changes.appliedDate = new Date().toISOString().slice(0, 10);
    updateApplication(id, changes);
    showToast(`Moved to ${STATUSES.find((s) => s.value === status).label}`, "info");
  };

  const confirmDelete = () => {
    deleteApplication(pendingDelete.id);
    showToast(`Deleted ${pendingDelete.role} at ${pendingDelete.company}`, "info");
    setPendingDelete(null);
  };

  if (applications.length === 0) {
    return (
      <EmptyState
        icon="🗂️"
        title="No applications yet"
        description="Add the first job you're interested in, or load a few sample applications to explore the app."
      >
        <Button href="/applications/new">Add application</Button>
        <Button variant="secondary" onClick={loadSamples}>
          Load sample data
        </Button>
      </EmptyState>
    );
  }

  const tabs = [{ value: "all", label: "All", count: stats.total }, ...STATUSES.map((s) => ({ ...s, count: stats.byStatus[s.value] }))];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
          {tabs.map((tab) => (
            <button
              key={tab.value}
              role="tab"
              aria-selected={statusFilter === tab.value}
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                statusFilter === tab.value ? "bg-brand-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
              )}
            >
              {tab.label} <span className="opacity-70">{tab.count}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search company, role or skill…"
            aria-label="Search applications"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 sm:w-64"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort applications"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon="🔍" title="No matches" description="Try a different status or search term.">
          <Button
            variant="secondary"
            onClick={() => {
              setStatusFilter("all");
              setQuery("");
            }}
          >
            Clear filters
          </Button>
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((app) => (
            <ApplicationCard key={app.id} application={app} onStatusChange={handleStatusChange} onDelete={setPendingDelete} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this application?"
        message={pendingDelete ? `${pendingDelete.role} at ${pendingDelete.company} will be removed permanently.` : ""}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
