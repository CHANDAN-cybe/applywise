"use client";

import { useRouter } from "next/navigation";
import ApplicationForm from "@/components/applications/ApplicationForm";
import PageHeader from "@/components/layout/PageHeader";
import Card from "@/components/ui/Card";
import { useApplications } from "@/context/ApplicationsContext";
import { useToast } from "@/context/ToastContext";

export default function NewApplicationPage() {
  const router = useRouter();
  const { addApplication } = useApplications();
  const { showToast } = useToast();

  const handleSubmit = (values) => {
    const created = addApplication({ ...values, source: "Manual" });
    showToast(`Added ${created.role} at ${created.company}`);
    router.push(`/applications/${created.id}`);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Add application" description="Paste a job posting to autofill, or enter the details yourself." />
      <Card>
        <ApplicationForm onSubmit={handleSubmit} onCancel={() => router.back()} submitLabel="Save application" showAutofill />
      </Card>
    </div>
  );
}
