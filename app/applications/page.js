"use client";

import ApplicationList from "@/components/applications/ApplicationList";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/StateViews";
import { useApplications } from "@/context/ApplicationsContext";

export default function ApplicationsPage() {
  const { hydrated } = useApplications();

  return (
    <>
      <PageHeader title="Applications" description="Search, filter and update every job you are tracking.">
        <Button href="/applications/new">+ Add application</Button>
      </PageHeader>
      {hydrated ? <ApplicationList /> : <LoadingState label="Loading applications…" />}
    </>
  );
}
