import { NextResponse } from "next/server";
import { stripHtml } from "@/lib/utils";

// Remotive's public API asks for very few requests (a handful per day), so we:
//  1. fetch one list per category on the server and cache it for 6 hours, and
//  2. do the text search ourselves on the cached list.
// Remotive terms: link back to the original posting and credit Remotive (done in the UI).
const REMOTIVE_URL = "https://remotive.com/api/remote-jobs";
const CACHE_SECONDS = 6 * 60 * 60;

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = (searchParams.get("category") || "software-dev").replace(/[^a-z-]/gi, "");
  const search = (searchParams.get("search") || "").trim().toLowerCase();
  const limit = Math.min(Math.max(Number(searchParams.get("limit")) || 24, 1), 60);

  let res;
  try {
    res = await fetch(`${REMOTIVE_URL}?category=${encodeURIComponent(category)}&limit=200`, {
      headers: { Accept: "application/json" },
      next: { revalidate: CACHE_SECONDS },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return NextResponse.json({ error: "Could not reach the jobs service. Please try again." }, { status: 502 });
  }

  if (!res.ok) {
    return NextResponse.json({ error: `Jobs service returned an error (${res.status}).` }, { status: 502 });
  }

  const data = await res.json();
  const all = (data.jobs || []).map((job) => ({
    id: String(job.id),
    url: job.url,
    title: job.title,
    company: job.company_name,
    logo: job.company_logo || "",
    category: job.category,
    jobType: (job.job_type || "").replace(/_/g, " "),
    publishedAt: job.publication_date,
    location: job.candidate_required_location || "Anywhere",
    salary: job.salary || "",
    tags: Array.isArray(job.tags) ? job.tags.slice(0, 6) : [],
    description: stripHtml(job.description).slice(0, 6000),
  }));

  const filtered = search
    ? all.filter((job) =>
        [job.title, job.company, job.location, job.tags.join(" "), job.description].join(" ").toLowerCase().includes(search)
      )
    : all;

  return NextResponse.json({ jobs: filtered.slice(0, limit), total: filtered.length });
}
