"use client";

import Link from "next/link";
import Badge from "@/components/ui/Badge";
import StatusBadge from "@/components/applications/StatusBadge";
import { STATUSES } from "@/lib/constants";
import { formatDate, scoreTone } from "@/lib/utils";

// Props are destructured in the signature. `onStatusChange` and `onDelete` are callbacks
// passed down from the parent (child -> parent communication).
export default function ApplicationCard({ application, onStatusChange, onDelete }) {
  const { id, company, role, location, salary, status, appliedDate, skills = [], matchScore } = application;

  return (
    <article className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/applications/${id}`} className="block truncate text-base font-semibold text-slate-900 hover:text-brand-700">
            {role}
          </Link>
          <p className="truncate text-sm text-slate-600">{company}</p>
        </div>
        <StatusBadge status={status} />
      </div>

      <dl className="mt-3 space-y-1 text-sm text-slate-500">
        {location && (
          <div className="flex gap-2">
            <dt className="sr-only">Location</dt>
            <dd>📍 {location}</dd>
          </div>
        )}
        {salary && (
          <div className="flex gap-2">
            <dt className="sr-only">Salary</dt>
            <dd>💰 {salary}</dd>
          </div>
        )}
        <div className="flex gap-2">
          <dt className="sr-only">Applied</dt>
          <dd>🗓️ {appliedDate ? `Applied ${formatDate(appliedDate)}` : "Not applied yet"}</dd>
        </div>
      </dl>

      {skills.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {skills.slice(0, 4).map((skill) => (
            <li key={skill}>
              <Badge tone="brand">{skill}</Badge>
            </li>
          ))}
          {skills.length > 4 && (
            <li>
              <Badge>+{skills.length - 4}</Badge>
            </li>
          )}
        </ul>
      )}

      {typeof matchScore === "number" && (
        <div className="mt-3">
          <Badge tone={scoreTone(matchScore)}>AI match {matchScore}%</Badge>
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-2 pt-4">
        <label className="sr-only" htmlFor={`status-${id}`}>
          Change status
        </label>
        <select
          id={`status-${id}`}
          value={status}
          onChange={(e) => onStatusChange(id, e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <div className="flex gap-1">
          <Link href={`/applications/${id}`} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-50">
            Open
          </Link>
          <button
            onClick={() => onDelete(application)}
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
