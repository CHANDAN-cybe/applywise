# ApplyWise – AI-powered job application tracker

**Problem:** Job seekers juggle dozens of applications across spreadsheets, emails and bookmarks. They forget follow-ups, lose track of which version of their CV went where, and spend hours rewriting cover letters.

**Solution:** ApplyWise is one place to discover remote jobs, track every application through a pipeline (Wishlist → Applied → Interviewing → Offer / Rejected), and use AI to cut the busywork.

Built for **Milestone 2 – Full Stack Frontend & AI-Powered Application Development** (Next.js, React, Context API, Tailwind CSS, REST APIs, Google Gemini).

## Features

| Area | What it does |
| --- | --- |
| Dashboard | Stats, pipeline breakdown, recent activity and "time to follow up" reminders |
| Applications (CRUD) | Create, view, edit, delete, search, filter by status, sort, quick status change |
| Job board (REST API) | Live remote jobs from the Remotive API with search, category filter, loading skeletons, error + retry, and one-click "Track job" |
| Profile | Your skills and summary, used to personalise the AI output |
| **AI #1 – Autofill** | Paste a job posting and Gemini fills company, role, location, salary and skills into the form |
| **AI #2 – Match score** | Scores your profile against a job (0–100) with strengths, gaps and improvement tips |
| **AI #3 – Cover letter** | Generates a tailored, editable cover letter in the tone you choose |
| **AI #4 – Interview prep** | Six role-specific practice questions with answering tips |

## Tech stack

- Next.js 16 (App Router) + React 19, JavaScript
- Tailwind CSS 4 (Flexbox + Grid, responsive, mobile menu)
- React Context API for global state, `localStorage` for persistence
- REST: Remotive jobs API (proxied through `/api/jobs`)
- AI: Google Gemini via a server-side route (`/api/ai`)

## Getting started

```bash
npm install
cp .env.example .env.local      # then paste your Gemini key into .env.local
npm run dev                     # http://localhost:3000
```

Get a free Gemini key at <https://aistudio.google.com/apikey>.

Environment variables (never commit real values – `.env*` is git-ignored):

| Variable | Required | Notes |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes, for AI features | Read only on the server (`app/api/ai/route.js`) |
| `GEMINI_MODEL` | No | Defaults to `gemini-3.5-flash-lite`. Check <https://ai.google.dev/gemini-api/docs/models> for current model IDs and change it here if needed |

Without a key the app still works; AI buttons show a clear "AI is not configured" message.

## Deploy (Vercel)

1. Push this folder to a GitHub repository.
2. On <https://vercel.com/new> import the repo (framework is detected automatically).
3. Under **Environment Variables** add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`).
4. Deploy, then submit the live URL.

## Project structure

```
app/
  layout.js, globals.css          Root layout, providers, navbar
  page.js                         Dashboard
  applications/                   List, /new, and /[id] (detail + edit + AI panel)
  jobs/page.js                    Job board (fetch + loading/error states)
  profile/page.js                 Profile form
  api/jobs/route.js               Remotive proxy + 6h server cache + search
  api/ai/route.js                 Gemini endpoint (extract | match | coverLetter | interview)
components/
  ui/                             Button, Card, Badge, Field, TagInput, ConfirmDialog, toasts, state views
  layout/                         Navbar, PageHeader
  applications/                   Form, card, list, stats, pipeline, follow-ups
  jobs/                           JobCard
  ai/                             JobAutofill, AIAssistantPanel
context/                          ApplicationsContext, ProfileContext, ToastContext
hooks/                            useLocalStorage, useAI
lib/                              constants, validators, utils, gemini client, prompts, sample data
```

## Where each Milestone 2 requirement is met

**React & Next.js**
- Functional components + JSX everywhere; props destructured in signatures (`ApplicationCard`, `JobCard`, `Button`).
- Reusable components in `components/ui/` (Button, Card, Badge, Field, TagInput, ConfirmDialog).
- Conditional rendering: empty / loading / error states, mobile menu, editing mode, AI panel gating.
- Dynamic lists: `.map()` with keys for applications, jobs, skills, AI results.
- Routing: App Router pages, dynamic route `/applications/[id]`, `Link`, `useRouter`, `usePathname`, `useParams`.

**State management & communication**
- `useState` / `useEffect` (debounced search, fetching with AbortController, localStorage sync).
- Objects and arrays in state: form values object, immutable array updates for applications and skills.
- Controlled forms with validation (`lib/validators.js`): `ApplicationForm`, profile form.
- Child → parent communication via callbacks: `JobAutofill → onExtracted`, `ApplicationCard → onStatusChange/onDelete`, `JobCard → onTrack`.
- Context API: `createContext` + Provider + `useContext` in `context/*.js`, wired in `components/Providers.js`; consumed by the Navbar, dashboard, jobs page, AI panel etc. so no prop drilling.

**Tailwind CSS**
- Flexbox and Grid layouts, responsive breakpoints (`sm`, `md`, `lg`, `xl`), mobile hamburger navigation, reusable styled primitives.

**API integration**
- `fetch` to `/api/jobs` (Remotive) and `/api/ai` (Gemini), with loading skeletons, error messages and retry.
- CRUD on applications (create manual / from API / from AI autofill, read, update, delete).

**AI integration**
- Four features listed above, all tied to the job-search problem (not a generic chatbot).
- Prompts treat job text as untrusted data, input is length-limited, outputs are normalised before reaching the UI.

## Screenshots to capture for submission

1. Dashboard with sample data (click **Load sample data** on the empty dashboard)
2. Applications list with filters
3. Add application page after using **Autofill with AI**
4. Application detail with the **Match score** result
5. Generated cover letter
6. Job board with live results
7. Mobile view (browser dev tools, ~390px wide) with the menu open

## Notes

- Application and profile data live in the browser (`localStorage`); there is no database or login. Your profile is sent to Gemini only when you click an AI button.
- Remotive asks API users to keep requests low and to credit and link back to them. The server caches results for 6 hours, and the UI links to the original posting with attribution.
