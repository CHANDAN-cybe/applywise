// Application pipeline stages. `tone` maps to Tailwind classes in StatusBadge.
export const STATUSES = [
  { value: "wishlist", label: "Wishlist", tone: "slate" },
  { value: "applied", label: "Applied", tone: "blue" },
  { value: "interview", label: "Interviewing", tone: "amber" },
  { value: "offer", label: "Offer", tone: "green" },
  { value: "rejected", label: "Rejected", tone: "red" },
];

export const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Internship", "Freelance"];

// Categories supported by the Remotive API (a subset of /api/remote-jobs/categories).
export const JOB_CATEGORIES = [
  { value: "software-dev", label: "Software Development" },
  { value: "data", label: "Data" },
  { value: "design", label: "Design" },
  { value: "product", label: "Product" },
  { value: "devops", label: "DevOps / Sysadmin" },
  { value: "qa", label: "QA" },
  { value: "marketing", label: "Marketing" },
  { value: "customer-support", label: "Customer Support" },
];

export const EMPTY_APPLICATION = {
  company: "",
  role: "",
  location: "",
  jobType: "Full-time",
  salary: "",
  status: "wishlist",
  appliedDate: "",
  jobUrl: "",
  skills: [],
  jobDescription: "",
  notes: "",
};

export const STORAGE_KEYS = {
  applications: "applywise.applications.v1",
  profile: "applywise.profile.v1",
};
