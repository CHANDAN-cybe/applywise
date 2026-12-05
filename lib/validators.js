import { todayISO } from "@/lib/utils";

function isValidUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// Returns an object of { fieldName: "error message" }. An empty object means valid.
export function validateApplication(values) {
  const errors = {};

  if (!values.company.trim()) errors.company = "Company name is required.";
  else if (values.company.length > 80) errors.company = "Keep the company name under 80 characters.";

  if (!values.role.trim()) errors.role = "Job title is required.";
  else if (values.role.length > 120) errors.role = "Keep the job title under 120 characters.";

  if (values.jobUrl.trim() && !isValidUrl(values.jobUrl.trim())) {
    errors.jobUrl = "Enter a valid link starting with http:// or https://";
  }

  if (values.status !== "wishlist") {
    if (!values.appliedDate) errors.appliedDate = "Add the date you applied.";
    else if (values.appliedDate > todayISO()) errors.appliedDate = "Applied date can't be in the future.";
  }

  if (values.notes.length > 2000) errors.notes = "Notes are limited to 2000 characters.";

  return errors;
}

export function validateProfile(values) {
  const errors = {};

  if (!values.name.trim()) errors.name = "Your name is required.";

  const years = Number(values.experienceYears);
  if (values.experienceYears === "" || Number.isNaN(years)) {
    errors.experienceYears = "Enter your years of experience (0 if you're a fresher).";
  } else if (years < 0 || years > 50) {
    errors.experienceYears = "Enter a number between 0 and 50.";
  }

  if (values.skills.length === 0) errors.skills = "Add at least one skill so the AI can compare you with jobs.";

  if (values.summary.length > 1500) errors.summary = "Keep the summary under 1500 characters.";

  return errors;
}
