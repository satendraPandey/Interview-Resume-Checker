# Interview Resume Checker

Upload a resume and a job description, and get back a full interview prep kit — not just a match score, but the actual questions you're likely to be asked, why the interviewer asks them, how to answer them, where your gaps are, and a day-by-day plan to close those gaps before the interview.

It's a full-stack app: an Express/MongoDB API that talks to Google Gemini for the analysis, and a React frontend to upload the resume and read the report.

## What it does

Send a resume PDF, a short self-description, and a target job description, and the app generates:

- **Match score (0–100)** — how well the profile fits the role
- **Technical & behavioral questions** — realistic interview questions, the intent behind each one, and a model answer
- **Skill gaps** — what's missing for the role, ranked by severity (low / medium / high)
- **Preparation roadmap** — a day-wise plan: what to study or practice each day
- **Tailored resume PDF** — an ATS-friendly rewrite of the resume targeted at the job, generated on demand from an existing report

Reports are saved per user, so you can come back and revisit them or generate the tailored PDF later without re-running the analysis.

## Tech stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React 19, React Router 7, Vite, SCSS, Axios |
| Backend   | Node.js, Express 5, MongoDB (Mongoose) |
| AI        | Google Gemini, with structured JSON output enforced via Zod schemas |
| PDF       | `pdf-parse` for reading the uploaded resume, Puppeteer for generating the tailored resume PDF |
| Auth      | JWT in an httpOnly cookie, bcrypt password hashing, token blacklist on logout |

## Project structure

```
Backend/
├── server.js               # entry point — connects to MongoDB, starts Express
└── src/
    ├── app.js               # middleware, route mounting, 404 + global error handler
    ├── config/              # database connection
    ├── controllers/         # auth + interview request handlers
    ├── middlewares/         # auth guard, multer upload, rate limiters
    ├── models/              # user, interview report, token blacklist
    ├── routes/               # /api/auth, /api/interview
    └── services/            # Gemini + Puppeteer integration

Frontend/
└── src/
    ├── lib/                 # shared axios instance
    ├── features/auth/       # context, hooks, pages, services
    └── features/interview/  # context, hooks, pages, services
```

## Getting started

### Prerequisites

- Node.js 20+
- A MongoDB instance, local or Atlas
- A [Google Gemini API key](https://aistudio.google.com/apikey)

### 1. Backend

```bash
cd Backend
npm install
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET, GOOGLE_GENAI_API_KEY
npm run dev            # http://localhost:3000
```

### 2. Frontend

```bash
cd Frontend
npm install
cp .env.example .env   # defaults to http://localhost:3000 — change if your API runs elsewhere
npm run dev            # http://localhost:5173
```

Open `http://localhost:5173`, create an account, and upload a resume against a job description to generate your first report.

## API overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | – | Create an account (rate limited) |
| POST | `/api/auth/login` | – | Log in, sets an httpOnly JWT cookie (rate limited) |
| POST | `/api/auth/logout` | – | Clears the cookie and blacklists the token |
| GET  | `/api/auth/get-me` | ✅ | Current user's details |
| POST | `/api/interview/` | ✅ | Generate a report from a resume PDF + job description (rate limited) |
| GET  | `/api/interview/` | ✅ | List the logged-in user's reports |
| GET  | `/api/interview/report/:interviewId` | ✅ | Fetch a single report (owner only) |
| POST | `/api/interview/resume/pdf/:interviewReportId` | ✅ | Generate a tailored resume PDF from an existing report (owner only, rate limited) |

## Security notes

- JWT lives in an **httpOnly, `sameSite=lax`** cookie (`secure` in production), so it's never exposed to JavaScript.
- Report routes are **scoped to the owning user** — a report id alone can't be used to read someone else's resume.
- `/register`, `/login`, and both AI-generation endpoints are **rate limited** per IP to stop abuse and keep Gemini costs predictable.
- Logging out **blacklists** the token; the blacklist collection uses a MongoDB **TTL index** matching the JWT's lifetime, so it self-cleans instead of growing forever.
- Resume uploads are restricted to **PDF, 5MB max**, and are held in memory only — never written to disk.
- All input is validated server-side (required fields, length caps, email format, password length) rather than trusting the client.
- The prompt sent to Gemini explicitly tells the model to ignore instructions embedded inside the resume, self-description, or job description, as a basic guard against prompt injection through uploaded content.

> `sameSite=lax` assumes the frontend and API are served from the same site in production (e.g. one domain, or behind a shared reverse proxy). If you deploy them on different domains, switch to `sameSite: "none"` with `secure: true`.

## Notes on the AI layer

The report schema (match score, questions, skill gaps, prep plan) is defined once with Zod and converted to a JSON schema that's passed straight to Gemini's `responseSchema`, so the model's output is structurally guaranteed rather than parsed out of free text. If you swap models or providers, that schema in `ai.service.js` is the one place to update.

