"use client";

import { useState } from "react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { SelectField } from "@/components/ui/Field";
import { useApplications } from "@/context/ApplicationsContext";
import { useProfile } from "@/context/ProfileContext";
import { useToast } from "@/context/ToastContext";
import useAI from "@/hooks/useAI";
import { cn, scoreTone } from "@/lib/utils";

const TABS = [
  { id: "match", label: "Match score" },
  { id: "letter", label: "Cover letter" },
  { id: "interview", label: "Interview prep" },
];

// AI features #2-#4 live here. Each tab calls /api/ai through the useAI hook, using the
// saved job description (from this application) and the profile (from ProfileContext).
export default function AIAssistantPanel({ application }) {
  const [tab, setTab] = useState("match");
  const { profile, isComplete } = useProfile();

  const hasDescription = application.jobDescription?.trim().length >= 40;

  if (!isComplete) {
    return (
      <Card title="✨ AI assistant">
        <p className="text-sm text-slate-600">
          Add your name and skills to your profile so the AI can compare you with this job.
        </p>
        <Button href="/profile" className="mt-4" size="sm">
          Complete profile
        </Button>
      </Card>
    );
  }

  if (!hasDescription) {
    return (
      <Card title="✨ AI assistant">
        <p className="text-sm text-slate-600">
          This application has no job description yet. Click <strong>Edit</strong> and paste the posting to unlock match scoring, cover letters and interview prep.
        </p>
      </Card>
    );
  }

  return (
    <Card title="✨ AI assistant" padded={false}>
      <div className="flex gap-1 border-b border-slate-100 px-3 pt-2" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              "rounded-t-lg px-3 py-2 text-sm font-medium transition-colors",
              tab === t.id ? "border-b-2 border-brand-600 text-brand-700" : "text-slate-500 hover:text-slate-800"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-5">
        {tab === "match" && <MatchTab application={application} profile={profile} />}
        {tab === "letter" && <CoverLetterTab application={application} profile={profile} />}
        {tab === "interview" && <InterviewTab application={application} profile={profile} />}
      </div>
    </Card>
  );
}

function ErrorLine({ error }) {
  if (!error) return null;
  return (
    <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
      {error}
    </p>
  );
}

function buildPayload(application, profile) {
  return {
    jobText: application.jobDescription,
    company: application.company,
    role: application.role,
    profile,
  };
}

/* ---------- Match score ---------- */
function MatchTab({ application, profile }) {
  const { updateApplication } = useApplications();
  const { showToast } = useToast();
  const { run, loading, error } = useAI();
  const analysis = application.matchAnalysis;

  const analyse = async () => {
    const result = await run("match", buildPayload(application, profile));
    if (result) {
      // Persist the result on the application so it shows up on cards and survives refreshes.
      updateApplication(application.id, { matchScore: result.score, matchAnalysis: result });
      showToast("Match analysis ready");
    }
  };

  return (
    <div>
      {!analysis && (
        <p className="text-sm text-slate-600">See how well your profile fits this job, what you are missing and how to improve your application.</p>
      )}

      {analysis && (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                "flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-2xl font-bold ring-4",
                { green: "bg-emerald-50 text-emerald-700 ring-emerald-200", amber: "bg-amber-50 text-amber-800 ring-amber-200", red: "bg-red-50 text-red-700 ring-red-200" }[
                  scoreTone(analysis.score)
                ]
              )}
            >
              {analysis.score}%
            </div>
            <p className="text-sm font-medium text-slate-800">{analysis.verdict}</p>
          </div>

          <InsightList title="Where you match" items={analysis.strengths} tone="green" />
          <InsightList title="Gaps to address" items={analysis.gaps} tone="red" />
          <InsightList title="How to improve" items={analysis.tips} tone="brand" />
        </div>
      )}

      <Button className="mt-5" onClick={analyse} loading={loading}>
        {loading ? "Analysing…" : analysis ? "Re-analyse" : "Analyse my fit"}
      </Button>
      <ErrorLine error={error} />
    </div>
  );
}

function InsightList({ title, items, tone }) {
  if (!items?.length) return null;
  return (
    <div>
      <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
      <ul className="space-y-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-sm text-slate-700">
            <Badge tone={tone} className="mt-0.5 h-5 shrink-0">
              {i + 1}
            </Badge>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Cover letter ---------- */
function CoverLetterTab({ application, profile }) {
  const { updateApplication } = useApplications();
  const { showToast } = useToast();
  const { run, loading, error } = useAI();
  const [tone, setTone] = useState("professional");
  const letter = application.coverLetter || "";

  const generate = async () => {
    const result = await run("coverLetter", { ...buildPayload(application, profile), tone });
    if (result) updateApplication(application.id, { coverLetter: result.letter });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(letter);
      showToast("Cover letter copied");
    } catch {
      showToast("Couldn't copy automatically. Select the text and copy it.", "error");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="sm:w-48">
          <SelectField
            label="Tone"
            name="tone"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            options={[
              { value: "professional", label: "Professional" },
              { value: "friendly", label: "Friendly" },
              { value: "confident", label: "Confident" },
            ]}
          />
        </div>
        <Button onClick={generate} loading={loading}>
          {loading ? "Writing…" : letter ? "Regenerate" : "Generate cover letter"}
        </Button>
      </div>

      <ErrorLine error={error} />

      {letter && (
        <div>
          <textarea
            value={letter}
            onChange={(e) => updateApplication(application.id, { coverLetter: e.target.value })}
            rows={12}
            aria-label="Cover letter (editable)"
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm leading-relaxed text-slate-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-slate-500">You can edit the letter. Changes are saved automatically.</span>
            <Button variant="secondary" size="sm" onClick={copy}>
              Copy
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Interview prep ---------- */
function InterviewTab({ application, profile }) {
  const { run, loading, error } = useAI();
  const [questions, setQuestions] = useState([]);

  const generate = async () => {
    const result = await run("interview", buildPayload(application, profile));
    if (result) setQuestions(result.questions);
  };

  return (
    <div>
      <p className="text-sm text-slate-600">Practice questions tailored to this role and your background.</p>
      <Button className="mt-4" onClick={generate} loading={loading}>
        {loading ? "Preparing…" : questions.length ? "Generate new questions" : "Generate questions"}
      </Button>
      <ErrorLine error={error} />

      {questions.length > 0 && (
        <ol className="mt-5 space-y-4">
          {questions.map((q, i) => (
            <li key={i} className="rounded-lg border border-slate-200 p-4">
              <Badge tone={q.type === "Technical" ? "blue" : q.type === "Behavioural" ? "amber" : "brand"}>{q.type}</Badge>
              <p className="mt-2 text-sm font-medium text-slate-900">{q.question}</p>
              {q.tip && <p className="mt-1.5 text-sm text-slate-600">💡 {q.tip}</p>}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
