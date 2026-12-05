"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/Field";
import TagInput from "@/components/ui/TagInput";
import JobAutofill from "@/components/ai/JobAutofill";
import { EMPTY_APPLICATION, JOB_TYPES, STATUSES } from "@/lib/constants";
import { todayISO } from "@/lib/utils";
import { validateApplication } from "@/lib/validators";

// Shared by the "new" page and the "edit" mode of the detail page.
// `initialValues` seeds the form; `onSubmit` receives the validated values.
export default function ApplicationForm({ initialValues, onSubmit, onCancel, submitLabel = "Save application", showAutofill = false }) {
  // Controlled form: a single object in state, updated immutably.
  const [values, setValues] = useState({ ...EMPTY_APPLICATION, ...initialValues });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const setField = (name, value) => {
    const next = { ...values, [name]: value };
    // Moving out of "wishlist" suggests today's date if none is set.
    if (name === "status" && value !== "wishlist" && !next.appliedDate) next.appliedDate = todayISO();
    setValues(next);
    if (touched[name] || errors[name]) setErrors(validateApplication(next));
  };

  const handleChange = (e) => setField(e.target.name, e.target.value);

  const handleBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
    setErrors(validateApplication(values));
  };

  const handleExtracted = (extracted) => {
    // Only overwrite fields the AI actually found, so manual input isn't wiped out.
    setValues((prev) => ({
      ...prev,
      company: extracted.company || prev.company,
      role: extracted.role || prev.role,
      location: extracted.location || prev.location,
      jobType: JOB_TYPES.includes(extracted.jobType) ? extracted.jobType : prev.jobType,
      salary: extracted.salary || prev.salary,
      skills: extracted.skills?.length ? extracted.skills : prev.skills,
      jobDescription: extracted.jobDescription || prev.jobDescription,
    }));
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validateApplication(values);
    setErrors(found);
    setTouched({ company: true, role: true, jobUrl: true, appliedDate: true, notes: true });
    if (Object.keys(found).length > 0) return;
    onSubmit({
      ...values,
      company: values.company.trim(),
      role: values.role.trim(),
      location: values.location.trim(),
      salary: values.salary.trim(),
      jobUrl: values.jobUrl.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {showAutofill && <JobAutofill onExtracted={handleExtracted} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Company *" name="company" value={values.company} onChange={handleChange} onBlur={handleBlur} error={errors.company} placeholder="e.g. Razorpay" />
        <TextField label="Job title *" name="role" value={values.role} onChange={handleChange} onBlur={handleBlur} error={errors.role} placeholder="e.g. Frontend Engineer" />
        <TextField label="Location" name="location" value={values.location} onChange={handleChange} placeholder="e.g. Bengaluru or Remote" />
        <TextField label="Salary" name="salary" value={values.salary} onChange={handleChange} placeholder="e.g. ₹18–26 LPA" />
        <SelectField label="Job type" name="jobType" value={values.jobType} onChange={handleChange} options={JOB_TYPES} />
        <SelectField label="Status" name="status" value={values.status} onChange={handleChange} options={STATUSES} />
        {values.status !== "wishlist" && (
          <TextField
            label="Date applied *"
            name="appliedDate"
            type="date"
            max={todayISO()}
            value={values.appliedDate}
            onChange={handleChange}
            onBlur={handleBlur}
            error={errors.appliedDate}
          />
        )}
        <TextField
          label="Job posting link"
          name="jobUrl"
          type="url"
          value={values.jobUrl}
          onChange={handleChange}
          onBlur={handleBlur}
          error={errors.jobUrl}
          placeholder="https://…"
        />
      </div>

      <TagInput label="Key skills" tags={values.skills} onChange={(skills) => setField("skills", skills)} placeholder="Type a skill and press Enter" />

      <TextAreaField
        label="Job description"
        name="jobDescription"
        rows={6}
        value={values.jobDescription}
        onChange={handleChange}
        hint="Saved with the application so the AI can score your fit and write a cover letter later."
      />

      <TextAreaField
        label="Notes"
        name="notes"
        rows={3}
        value={values.notes}
        onChange={handleChange}
        onBlur={handleBlur}
        error={errors.notes}
        hint={`${values.notes.length}/2000`}
        placeholder="Recruiter name, interview dates, follow-ups…"
      />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}
