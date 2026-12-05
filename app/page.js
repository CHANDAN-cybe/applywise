"use client";

import Button from "@/components/ui/Button";
import { EmptyState, LoadingState } from "@/components/ui/StateViews";
import PageHeader from "@/components/layout/PageHeader";
import StatsGrid from "@/components/applications/StatsGrid";
import PipelineBar from "@/components/applications/PipelineBar";
import FollowUps from "@/components/applications/FollowUps";
import RecentApplications from "@/components/applications/RecentApplications";
import { useApplications } from "@/context/ApplicationsContext";
import { useProfile } from "@/context/ProfileContext";

export default function DashboardPage() {
  const { applications, stats, hydrated, loadSamples } = useApplications();
  const { profile, isComplete } = useProfile();

  if (!hydrated) return <LoadingState label="Loading your dashboard…" />;

  const greeting = profile.name ? `Welcome back, ${profile.name.split(" ")[0]}` : "Welcome to ApplyWise";

  return (
    <>
      <PageHeader title={greeting} description="Your job search at a glance.">
        <Button href="/jobs" variant="secondary">
          Find jobs
        </Button>
        <Button href="/applications/new">+ Add application</Button>
      </PageHeader>

      {!isComplete && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-700">
            <strong>Set up your profile</strong> to unlock AI match scores, cover letters and interview prep.
          </p>
          <Button href="/profile" size="sm">
            Set up profile
          </Button>
        </div>
      )}

      {applications.length === 0 ? (
        <EmptyState
          icon="🚀"
          title="Start tracking your job search"
          description="Add applications manually, save roles from the job board, or load sample data to see how the dashboard works."
        >
          <Button href="/applications/new">Add application</Button>
          <Button href="/jobs" variant="secondary">
            Browse jobs
          </Button>
          <Button variant="ghost" onClick={loadSamples}>
            Load sample data
          </Button>
        </EmptyState>
      ) : (
        <div className="space-y-6">
          <StatsGrid stats={stats} />
          <PipelineBar stats={stats} />
          <div className="grid gap-6 lg:grid-cols-2">
            <RecentApplications applications={applications} />
            <FollowUps applications={applications} />
          </div>
        </div>
      )}
    </>
  );
}
