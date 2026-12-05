// Demo data so the dashboard looks meaningful on first run (and for screenshots).
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 10);
}

const base = { jobUrl: "", jobDescription: "", notes: "", jobType: "Full-time", source: "Sample" };

export function buildSampleApplications() {
  const now = new Date().toISOString();
  const items = [
    {
      company: "Razorpay",
      role: "Frontend Engineer (React)",
      location: "Bengaluru, India",
      salary: "₹18–26 LPA",
      status: "interview",
      appliedDate: daysAgo(9),
      skills: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
      notes: "Round 1 cleared. Machine-coding round next week — revise Context API and custom hooks.",
    },
    {
      company: "Zerodha",
      role: "Full Stack Developer",
      location: "Remote (India)",
      salary: "₹20–30 LPA",
      status: "applied",
      appliedDate: daysAgo(10),
      skills: ["React", "Node.js", "PostgreSQL"],
      notes: "Applied through the careers page. Follow up with the recruiter.",
    },
    {
      company: "Postman",
      role: "Software Engineer Intern",
      location: "Bengaluru, India",
      jobType: "Internship",
      salary: "₹60k / month",
      status: "applied",
      appliedDate: daysAgo(3),
      skills: ["JavaScript", "REST APIs", "React"],
    },
    {
      company: "Swiggy",
      role: "UI Engineer",
      location: "Bengaluru, India",
      salary: "",
      status: "wishlist",
      appliedDate: "",
      skills: ["React", "CSS", "Accessibility"],
      notes: "Referral possible via a college senior.",
    },
    {
      company: "Atlassian",
      role: "Junior Web Developer",
      location: "Remote",
      salary: "$70k–$90k",
      status: "offer",
      appliedDate: daysAgo(24),
      skills: ["React", "TypeScript", "GraphQL"],
      notes: "Offer received! Need to respond by Friday.",
    },
    {
      company: "Flipkart",
      role: "SDE-1 Frontend",
      location: "Bengaluru, India",
      salary: "₹22 LPA",
      status: "rejected",
      appliedDate: daysAgo(30),
      skills: ["React", "Redux", "Performance"],
      notes: "Rejected after the DSA round. Practise more graph problems.",
    },
  ];

  return items.map((item, i) => ({
    ...base,
    ...item,
    id: `sample-${i + 1}`,
    createdAt: now,
    updatedAt: now,
  }));
}
