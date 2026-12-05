"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/Field";
import useAI from "@/hooks/useAI";

// AI feature #1 – AI-assisted form filling.
// The user pastes a job posting; Gemini extracts structured fields and hands them
// to the parent form through the `onExtracted` callback.
export default function JobAutofill({ onExtracted }) {
  const [text, setText] = useState("");
  const { run, loading, error } = useAI();
  const [done, setDone] = useState(false);

  const handleExtract = async () => {
    setDone(false);
    const result = await run("extract", { jobText: text });
    if (result) {
      onExtracted({ ...result, jobDescription: text.trim() });
      setDone(true);
    }
  };

  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-5">
      <div className="mb-3 flex items-start gap-3">
        <span className="text-xl" aria-hidden="true">
          ✨
        </span>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Autofill from a job posting</h2>
          <p className="text-sm text-slate-600">Paste the job description and let AI fill in the company, role, location, salary and skills.</p>
        </div>
      </div>

      <TextAreaField
        name="autofill-text"
        rows={5}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setDone(false);
        }}
        placeholder="Paste the full job description here…"
        aria-label="Job description to autofill from"
      />

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="button" onClick={handleExtract} loading={loading} disabled={text.trim().length < 40}>
          {loading ? "Reading posting…" : "Autofill with AI"}
        </Button>
        {done && <span className="text-sm font-medium text-emerald-700">Filled! Review the fields below before saving.</span>}
        {error && (
          <span className="text-sm font-medium text-red-600" role="alert">
            {error}
          </span>
        )}
      </div>
    </div>
  );
}
