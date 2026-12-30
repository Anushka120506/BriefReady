# BriefReady — Evidence-led project clarity

**Team:** TRIPLE A (Anushka Gupta – Team Leader, Aryan Rathore, Aarush Gupta)

BriefReady converts vague, incomplete, and unstructured client project requests into structured, evidence-backed, editable project briefs and A4 PDF reports—without requiring any paid external AI API.

## Key Features
- **Evidence-led Requirement Classification:** Separates confirmed requirements from vague or subjective wording while preserving exact `sourceQuote` evidence.
- **Context-Aware Missing Decisions:** Detects genuinely missing project decisions (deadline, budget, pages/screens, content responsibility, target audience, technology, roles, definition of done, payments, authentication, integrations) while recognizing equivalent wording and connecting urgency terms (e.g., `ASAP`) to unconfirmed deadlines.
- **Deliverables Checklist:** Extracts requested project deliverables separately from functional requirements, with interactive review checkboxes and completion progress.
- **Prioritised Client Questions:** Generates deduplicated `HIGH`, `MEDIUM`, and `LOW` priority clarification questions linked to their triggering missing decision or unclear phrase.
- **Editable Brief & A4 PDF Export:** Auto-generates a project title (editable), supports live brief editing, one-click copying, and clean browser-based A4 PDF export.

## Tech Stack
- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + Lucide React
- **Backend:** Deterministic rule-based analysis engine at `POST /api/analyze`

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build
```bash
npm run build
npm run start
```

## API Endpoint
- **`POST /api/analyze`**
  - Request JSON: `{ "request": "<10–12,000 characters>" }`
  - Responses: `200` (structured analysis), `400` (validation/JSON error), `500` (unexpected server error).

## Known Limitations
- The analysis engine uses deterministic regex and heuristic rules rather than an external LLM, so unusual phrasing or implicit requirements should always be reviewed with the client.
