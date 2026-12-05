"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AIAssistantPanel from "@/components/ai/AIAssistantPanel";
import ApplicationForm from "@/components/applications/ApplicationForm";
import StatusBadge from "@/components/applications/StatusBadge";
import PageHeader from "@/components/layout/PageHeader";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { EmptyState, LoadingState } from "@/components/ui/StateViews";
import { useApplications } from "@/context/ApplicationsContext";
import { useToast } from "@/context/ToastContext";
import { STATUSES } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export default function ApplicationDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { getApplication, updateApplication, deleteApplication, hydrated } = useApplications();
  const { showToast } = useToast();
  const [editing, setEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!hydrated) return <LoadingState label="Loading application…" />;

  const application = getApplication(id);

  if (!application) {
    return (
      <EmptyState icon="🤷" title="Application not found" description="It may have been deleted, or the link is incorrect.">
        <Button href="/applications">Back to applications</Button>
      </EmptyState>
    );
  }

  const handleSave = (values) => {
    updateApplication(application.id, values);
    setEditing(false);
    showToast("Application updated");
  };

  const handleStatus = (status) => {
    const changes = { status };
    if (status !== "wishlist" && !application.appliedDate) changes.appliedDate = new Date().toISOString().slice(0, 10);
    updateApplication(application.id, changes);
    showToast(`Moved to ${STATUSES.find((s) => s.value === status).label}`, "info");
  };

  const handleDelete = () => {
    deleteApplication(application.id);
    showToast("Application deleted", "info");
    router.push("/applications");
  };

  if (editing) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader title={`Edit ${application.role}`} description={application.company} />
        <Card>
          <ApplicationForm initialValues={application} onSubmit={handleSave} onCancel={() => setEditing(false)} submitLabel="Save changes" />
        </Card>
      </div>
    );
  }

  const details = [
    ["Location", application.location],
    ["Job type", application.jobType],
    ["Salary", application.salary],
    ["Applied", application.appliedDate ? formatDate(application.appliedDate) : "Not applied yet"],
  ];

  return (
    <>
      <Link href="/applications" className="mb-4 inline-block text-sm font-medium text-slate-500 hover:text-slate-800">
        ← All applications
      </Link>

      <PageHeader title={application.role} description={application.company}>
        <Button variant="secondary" onClick={() => setEditing(true)}>
          Edit
        </Button>
        <Button variant="danger" onClick={() => setConfirmOpen(true)}>
          Delete
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Overview">
            <div className="mb-4 flex items-center justify-between gap-3">
              <StatusBadge status={application.status} />
              <select
                value={application.status}
                onChange={(e) => handleStatus(e.target.value)}
                aria-label="Change status"
                className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <dl className="space-y-3 text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-slate-500">{label}</dt>
                  <dd className="text-right font-medium text-slate-900">{value || "—"}</dd>
                </div>
              ))}
              {application.jobUrl && (
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Posting</dt>
                  <dd>
                    <a href={application.jobUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-700 hover:underline">
                      Open link ↗
                    </a>
                  </dd>
                </div>
              )}
            </dl>

            {application.skills?.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-4">
                {application.skills.map((skill) => (
                  <li key={skill}>
                    <Badge tone="brand">{skill}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Notes">
            {application.notes ? (
              <p className="whitespace-pre-wrap text-sm text-slate-700">{application.notes}</p>
            ) : (
              <p className="text-sm text-slate-500">No notes yet. Use Edit to add some.</p>
            )}
          </Card>

          {application.jobDescription && (
            <Card title="Job description">
              <p className="max-h-72 overflow-y-auto whitespace-pre-wrap text-sm text-slate-700">{application.jobDescription}</p>
            </Card>
          )}
        </div>

        <div className="lg:col-span-3">
          <AIAssistantPanel application={application} />
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this application?"
        message={`${application.role} at ${application.company} will be removed permanently.`}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
