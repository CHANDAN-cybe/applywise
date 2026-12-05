import { NextResponse } from "next/server";
import { AIError, generateJSON } from "@/lib/gemini";
import { coverLetterPrompt, extractPrompt, interviewPrompt, matchPrompt } from "@/lib/prompts";

const MAX_TEXT = 12000;
const TONES = ["professional", "friendly", "confident"];

function clean(value, max = MAX_TEXT) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cleanProfile(profile = {}) {
  return {
    name: clean(profile.name, 100),
    headline: clean(profile.headline, 150),
    experienceYears: Number.isFinite(Number(profile.experienceYears)) ? Number(profile.experienceYears) : "",
    skills: Array.isArray(profile.skills) ? profile.skills.slice(0, 40).map((s) => clean(String(s), 40)) : [],
    summary: clean(profile.summary, 1500),
  };
}

// Normalises model output so the UI can rely on the shape even if the model drifts slightly.
const normalisers = {
  extract(r) {
    return {
      company: clean(r.company, 80),
      role: clean(r.role, 120),
      location: clean(r.location, 100),
      jobType: clean(r.jobType, 20),
      salary: clean(r.salary, 60),
      skills: Array.isArray(r.skills) ? r.skills.slice(0, 10).map((s) => clean(String(s), 40)).filter(Boolean) : [],
      summary: clean(r.summary, 400),
    };
  },
  match(r) {
    const list = (v) => (Array.isArray(v) ? v.slice(0, 5).map((s) => clean(String(s), 300)).filter(Boolean) : []);
    return {
      score: Math.max(0, Math.min(100, Math.round(Number(r.score) || 0))),
      verdict: clean(r.verdict, 200),
      strengths: list(r.strengths),
      gaps: list(r.gaps),
      tips: list(r.tips),
    };
  },
  coverLetter(r) {
    return { letter: clean(r.letter, 4000) };
  },
  interview(r) {
    const questions = Array.isArray(r.questions) ? r.questions.slice(0, 8) : [];
    return {
      questions: questions.map((q) => ({
        type: clean(q.type, 30) || "General",
        question: clean(q.question, 300),
        tip: clean(q.tip, 300),
      })),
    };
  },
};

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { action } = body;
  const jobText = clean(body.jobText);
  const company = clean(body.company, 80);
  const role = clean(body.role, 120);

  if (!["extract", "match", "coverLetter", "interview"].includes(action)) {
    return NextResponse.json({ error: "Unknown AI action." }, { status: 400 });
  }
  if (jobText.length < 40) {
    return NextResponse.json(
      { error: "Paste a longer job description (at least a few sentences) so the AI has something to work with." },
      { status: 400 }
    );
  }

  const profile = cleanProfile(body.profile);
  if (action !== "extract" && (!profile.name || profile.skills.length === 0)) {
    return NextResponse.json({ error: "Complete your profile (name and skills) first." }, { status: 400 });
  }

  try {
    let built;
    if (action === "extract") built = extractPrompt({ jobText });
    else if (action === "match") built = matchPrompt({ jobText, company, role, profile });
    else if (action === "coverLetter") {
      const tone = TONES.includes(body.tone) ? body.tone : "professional";
      built = coverLetterPrompt({ jobText, company, role, profile, tone });
    } else built = interviewPrompt({ jobText, company, role, profile });

    const raw = await generateJSON(built);
    return NextResponse.json({ result: normalisers[action](raw) });
  } catch (err) {
    if (err instanceof AIError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
