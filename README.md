# BriefReady — Deterministic Scope Defense Workbench

**Turning vague client conversations into evidence-backed project briefs and verified sign-off messages.**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Launch%20BriefReady-16a34a?style=for-the-badge)](https://brief-ready-blue.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=flat-square&logo=vercel)](https://vercel.com/)

## 🚀 Live Demo

**Try BriefReady:** https://brief-ready-blue.vercel.app/

**GitHub Repository:** https://github.com/Mehuli15/BriefReady

---

## 📌 The Problem

Freelancers and small development teams often receive vague project requirements through WhatsApp, email, and other messaging platforms.

A client might say:

> "I need a modern website ASAP with all the necessary features."

But important details remain undefined:

- How many pages are required?
- Who will provide the content and images?
- What does "modern" actually mean?
- What is the expected deadline?
- How many revisions are included?

Traditional AI summarizers may turn these ambiguities into assumptions, creating misunderstandings, scope creep, and potential disputes.

## 💡 Our Solution

**BriefReady is an AI-powered Deterministic Scope Defense Workbench** that transforms unstructured client conversations into structured, evidence-backed project briefs.

Instead of simply summarizing a conversation, BriefReady separates requirements into three categories:

| Category | Purpose |
|---|---|
| 🟢 Confirmed | Explicitly stated requirements supported by original evidence |
| 🟡 Unclear | Vague expressions that require clarification |
| 🔴 Missing | Important decisions that have not yet been provided |

Every extracted requirement is associated with its original text evidence. Missing decisions remain explicitly marked as `[TBC]` rather than being silently invented.

**Our core principle: AI can assist with interpretation, but it must not manufacture project commitments.**

---

## ✨ Key Features

### 1. AI-Powered Scope Audit
- Analyzes unstructured client requirements.
- Extracts confirmed facts with verbatim evidence.
- Detects ambiguous expressions and explains why they need clarification.
- Identifies missing project decisions.
- Uses structured AI output to organize the audit.

### 2. Evidence-Based Requirement Tracking
- Maintains original requirement evidence.
- Distinguishes initially confirmed facts from later clarifications.
- Uses a deterministic substring verification approach to validate extracted quotations against the source text.
- Helps prevent unsupported statements from being presented as confirmed facts.

### 3. Clarification Management
- Allows users to resolve missing decisions.
- Supports editable requirement values.
- Keeps updated requirements connected to their original evidence.
- Distinguishes blocker decisions from nice-to-know information.

### 4. Deliverables Management
- Organizes project deliverables.
- Helps users identify and manage what is included in the agreed scope.
- Makes deliverable expectations clearer before project sign-off.

### 5. Sign-Off Workbench
Generates a ready-to-send client confirmation message containing:

- Project sign-off
- Confirmed scope
- Items requiring clarification
- Pending decisions
- Protective guardrails

Unresolved decisions remain explicitly marked as `[TBC]`.

### 6. Provenance Overlay
BriefReady visually distinguishes the origin of information:

- 🟢 Green — Initially confirmed information
- 🔵 Blue — Information clarified afterward
- 🟣 Purple — Opt-in protective guardrails
- 🟡 Yellow — Items requiring clarification

The exported sign-off message remains clean and readable without the visual annotations.

### 7. Tone Shifter
Rewrites client-facing messages while preserving their original meaning and commitments.

Supports:

- **Channels:** WhatsApp and Email
- **Tones:** Informal, Neutral, and Formal
- Editable generated messages
- Editable email subjects
- Copy-ready output

The Tone Shifter is designed to preserve important project facts, scope, budgets, deadlines, deliverables, and commitments.

---

## ⚙️ How It Works

```text
Client Conversation
        |
        v
   AI Scope Audit
        |
        v
  Structured Extraction
        |
        v
  +----------------------+
  | Confirmed Facts      |
  | Unclear Requirements|
  | Missing Decisions   |
  +----------------------+
        |
        v
 Evidence Verification
        |
        v
 Clarification & Editing
        |
        v
  Sign-Off Generation
        |
        v
 Ready-to-Send Client Brief
```

### The Deterministic Layer

BriefReady is not designed as a generic AI summarizer.

Its distinguishing approach combines AI-assisted extraction with programmatic evidence validation.

For example, if the AI extracts a quotation as a confirmed requirement, the application checks whether that quotation actually exists in the original input.

This helps prevent fabricated evidence from being accepted as verified source text.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack application framework |
| React | Interactive user interface |
| TypeScript | Type safety and structured data |
| Tailwind CSS | Responsive UI styling |
| Google Gemini API | Requirement auditing and message rewriting |
| Gemini 3.5 Flash-Lite | AI model used by the application |
| `@google/genai` | Gemini API integration |
| Lucide React | Interface icons |
| Browser localStorage | Client-side persistence |
| Vercel | Deployment and hosting |

---

## 🤖 AI Tools Used

### Google Gemini API — Integrated AI Engine
Used within the application for:
- Analyzing client conversations.
- Extracting structured project requirements.
- Identifying vague and missing information.
- Rewriting messages in different communication tones.

### ChatGPT (OpenAI) — AI Coding Assistant
Used during development for:
- Debugging and troubleshooting.
- Implementation guidance.
- Code optimization and refactoring.
- UI/UX improvements.
- Understanding technical errors and deployment issues.

**Note:** ChatGPT assisted in development; Google Gemini powers the AI features integrated into the application.

---

## 🏗️ Project Structure

```text
BriefReady/
│
├── app/
│   ├── api/
│   │   ├── audit/
│   │   │   └── route.ts
│   │   └── tone-shift/
│   │       └── route.ts
│   │
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── public/
│
├── types/
│   └── brief.ts
│
├── .gitignore
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

---

## 💻 Run Locally

### Prerequisites

- Node.js 20.9 or later
- npm
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/Mehuli15/BriefReady.git
```

### 2. Navigate into the project

```bash
cd BriefReady
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Get your API key from [Google AI Studio](https://aistudio.google.com/apikey).

### 5. Start the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 6. Build for production

```bash
npm run build
```

---

## 🔐 Privacy & Security

- The Gemini API key is stored as a server-side environment variable.
- API credentials should never be committed to GitHub.
- `.env*` files are excluded through `.gitignore`.
- BriefReady uses browser localStorage for client-side persistence.
- Client requirements submitted for AI processing are sent to the configured Gemini API.

Users should avoid submitting confidential information unless they are authorized to share it with the configured AI service.

---

## 🌱 Future Scope

Potential improvements include:

1. **Automated Client Reply Re-Sync** — Automatically identify new client clarifications and reconnect them to existing requirements.
2. **Domain-Specific Audit Presets** — Specialized auditing templates for web development, UI/UX design, writing, and other freelance services.
3. **Statement of Work Export** — Generate professional, downloadable project scope documents.
4. **Enhanced Evidence and Version Tracking** — Maintain a clearer history of requirement changes and their supporting evidence.

---

## 🎯 Competitive Differentiation

Unlike generic AI summarization tools, BriefReady focuses on protecting project scope.

| Generic AI Summarizer | BriefReady |
|---|---|
| Produces a conversational summary | Produces a structured scope audit |
| May infer missing details | Explicitly marks missing decisions |
| Does not necessarily verify quotations | Validates extracted evidence programmatically |
| Treats requirements as a summary | Tracks confirmations and clarifications |
| Produces general text | Generates a structured client sign-off |

**BriefReady transforms AI-generated understanding into evidence-backed project commitments.**

---

## 🏆 Project Information

**Project:** BriefReady — Deterministic Scope Auditing & Sign-Off Workbench

**Hackathon:** CodeAstra India 2026

**Team Size:** 1

**Role:** Solo Full-Stack Developer & Product Designer

**Live Application:** https://brief-ready-blue.vercel.app/

---

## 📄 License

This project is currently a hackathon project. No open-source license has been specified.
