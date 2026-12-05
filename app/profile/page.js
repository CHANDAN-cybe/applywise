"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { LoadingState } from "@/components/ui/StateViews";
import TagInput from "@/components/ui/TagInput";
import { EMPTY_PROFILE, useProfile } from "@/context/ProfileContext";
import { useToast } from "@/context/ToastContext";
import { validateProfile } from "@/lib/validators";

export default function ProfilePage() {
  const { profile, saveProfile, hydrated } = useProfile();
  const { showToast } = useToast();
  const [values, setValues] = useState(EMPTY_PROFILE);
  const [errors, setErrors] = useState({});

  // Once the saved profile has been read from localStorage, copy it into the form.
  useEffect(() => {
    if (hydrated) setValues({ ...EMPTY_PROFILE, ...profile });
  }, [hydrated, profile]);

  if (!hydrated) return <LoadingState label="Loading profile…" />;

  const handleChange = (e) => setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const found = validateProfile(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    saveProfile({ ...values, name: values.name.trim(), experienceYears: Number(values.experienceYears) });
    showToast("Profile saved");
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Your profile" description="The AI uses this to score your fit and write cover letters in your voice. It is stored only in your browser until you use an AI feature." />
      <Card>
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Full name *" name="name" value={values.name} onChange={handleChange} error={errors.name} placeholder="e.g. Aarav Sharma" />
            <TextField
              label="Years of experience *"
              name="experienceYears"
              type="number"
              min="0"
              max="50"
              value={values.experienceYears}
              onChange={handleChange}
              error={errors.experienceYears}
              placeholder="0"
            />
          </div>
          <TextField label="Headline" name="headline" value={values.headline} onChange={handleChange} placeholder="e.g. Final-year CS student · React & Next.js" />
          <TagInput label="Skills *" tags={values.skills} onChange={(skills) => setValues((prev) => ({ ...prev, skills }))} error={errors.skills} />
          <TextAreaField
            label="Summary"
            name="summary"
            rows={5}
            value={values.summary}
            onChange={handleChange}
            error={errors.summary}
            hint={`${values.summary.length}/1500 · Projects, internships and achievements you'd like highlighted.`}
          />
          <div className="flex justify-end">
            <Button type="submit">Save profile</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
