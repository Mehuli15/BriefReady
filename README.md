# BriefReady — Deterministic Scope Defense Workbench

**Turn vague client requests into clear, evidence-backed project requirements.**

BriefReady is an AI-powered scope management workbench designed to help freelancers, developers, and project teams avoid misunderstandings, unclear expectations, and scope creep.

It analyzes client briefs, identifies confirmed requirements, highlights ambiguity, tracks changes, and helps create a clearer project sign-off.

## 🚀 Live Demo

**Coming soon** — deployment link will be added after deployment.

## ✨ Key Features

### 1. AI-Powered Brief Audit
- Analyze client requirements using Google's Gemini API.
- Extract confirmed facts from the original brief.
- Identify vague or unclear requirements.
- Highlight missing decisions that need client clarification.
- Preserve exact client statements as supporting evidence.

### 2. Evidence-Based Requirement Tracking
- Keep original client statements connected to extracted requirements.
- Track requirements that were clarified or changed later.
- Distinguish initially confirmed facts, later clarifications, and reviewer edits.
- Help identify inconsistencies between original evidence and updated requirements.

### 3. Clarification Management
- Review and edit unclear requirements.
- Identify missing project decisions.
- Reduce duplicate or overlapping clarification points.
- Make unresolved expectations easier to communicate.

### 4. Deliverables Checklist
- Review project deliverables.
- Add, edit, and remove deliverables.
- Track what is included in the agreed project scope.

### 5. Sign-Off Workbench
- Generate a structured scope sign-off summary.
- Distinguish different types of requirement updates visually.
- Include protective scope guardrails.
- Copy the final sign-off for sharing with clients.

### 6. Tone Shifter
- Rewrite client-facing messages for WhatsApp and Email.
- Choose Informal, Neutral, or Formal tone.
- Edit the generated message before copying.
- Preserve the original meaning, facts, deadlines, budget, deliverables, and commitments.

### 7. Local Persistence
- Save the working brief and audit results in browser local storage.
- Restore saved work when the application is reopened in the same browser.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Styling and responsive UI |
| Google Gemini API | AI-powered requirement analysis and message rewriting |
| Lucide React | Icons |
| Browser Local Storage | Local persistence |

## 🤖 AI Tools Used

- **ChatGPT (OpenAI):** Used as an AI coding assistant for debugging, code optimization, implementation guidance, UI improvements, and troubleshooting during development.
- **Google Gemini API:** Integrated into the application for AI-powered requirement analysis and client message rewriting.

## ⚙️ How It Works

1. **Input:** Paste the original client brief.
2. **Audit:** Gemini analyzes the brief and extracts requirements.
3. **Review:** Examine confirmed facts, unclear statements, and missing decisions.
4. **Refine:** Edit requirements and manage deliverables.
5. **Protect:** Review scope guardrails and prepare the sign-off.
6. **Communicate:** Use Tone Shifter to prepare client-facing messages.

BriefReady combines AI-based language understanding with deterministic application logic for evidence checks, requirement tracking, and reviewer-controlled edits.

## 🧠 What Makes BriefReady Different?

Most AI tools focus on generating or summarizing project requirements.

BriefReady focuses on **protecting the agreed project scope**.

It helps users understand:
- What the client originally said.
- Which requirements were clarified later.
- What has been edited by the reviewer.
- Which decisions are still pending.
- What should be included in the final sign-off.

The goal is to make project expectations more transparent and reduce avoidable scope disputes.

## 🖥️ Getting Started

### Prerequisites
- Node.js (LTS version recommended)
- npm
- A Google Gemini API key

### Installation

Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate into the project:

```bash
cd briefready
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder with your own Gemini API key.

**Important:** Never commit `.env.local` or expose your API key in the repository.

### Run Locally

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

## 📁 Project Structure

```text
briefready/
├── app/
│   ├── api/
│   │   ├── audit/
│   │   │   └── route.ts
│   │   └── tone-shift/
│   │       └── route.ts
│   ├── page.tsx
│   └── ...
├── types/
│   └── brief.ts
├── public/
├── .gitignore
├── package.json
└── README.md
```

*The structure above shows the main application areas; your repository may contain additional files.*

## 🔒 Privacy and Security

- Gemini API calls are handled through server-side API routes.
- The API key is stored in an environment variable.
- Working brief data is stored in the user's browser local storage.
- Do not commit secrets, API keys, or private credentials to GitHub.

## 🔮 Future Improvements

1. **Automated Client Reply Re-Sync:** Compare new client messages with previously agreed requirements and identify scope changes or contradictions.
2. **Domain-Specific Audit Presets:** Introduce specialized audit rules for websites, mobile applications, graphic design, and other project types.
3. **One-Click Statement of Work Export:** Generate a professional downloadable Statement of Work PDF.

## 👨‍💻 Project Information

**Project:** BriefReady — Deterministic Scope Defense Workbench

**Event:** CodeAstra India 2026

---

**BriefReady — Clear requirements. Protected scope. Better client communication.**