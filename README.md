# Cross-Cutting Concerns Architect

A lightweight local web application for software architecture teams to collaboratively analyze, classify, and document cross-cutting concerns across a government software ecosystem during architecture workshops.

## Key Capabilities

- **Enterprise Dashboard**: Live metrics (total concerns, under discussion, confirmed classifications, incomplete assessments, awaiting decisions) and concerns grouped by architectural classification.
- **Concerns Inventory & CRUD**: Searchable, filterable table of concerns with create, edit, duplicate, and confirmed delete operations. Preloaded with 14 sample ecosystem concerns.
- **51-Question Architectural Assessment**: Organized across 8 structured workshop sections (Purpose & Scope, Ownership & Responsibilities, Architectural Classification, Communication & Dependencies, Performance & Scalability, Security & Governance, Reliability & Operations, Implementation Strategy) with progressive saving and answer statuses (`Not Answered`, `Answered`, `Not Applicable`, `Not Decided`).
- **Database-Driven Question Management**: Add, edit, disable/enable, and reorder questions stored in SQLite; supports single-line, multi-line, single-select, multi-select, and Yes/No/Not Decided inputs; propagates new applicable questions to existing concerns while preserving historical answers.
- **Dependencies Management & Visual Diagram**: Map mandatory/optional dependencies between cataloged concerns or external components, with per-concern and ecosystem-wide SVG dependency diagrams.
- **Architecture Decisions (ADRs)**: Record multiple architectural decisions per concern with context, evaluated options (pros/cons), selected option, reasoning, consequences, status, date, and participants.
- **Evidence-Based Classification Review**: Evaluates questionnaire answers (never the concern name) to surface supporting and contradicting evidence across all 4 implementation types (`Shared Library / SDK`, `Platform Service`, `Infrastructure Service`, `Application / Module-Level`). Supports multi-type hybrid classification with mandatory separation-of-responsibilities documentation and explicit team confirmation.
- **Blueprint Generation**: Exports a complete 13-section **Cross-Cutting Concerns Architecture Blueprint** in Markdown (`.md`) and JSON (`.json`), strictly separating confirmed decisions, recommendations, pending decisions, and unresolved questions.

## Technology Stack

- **Backend**: Node.js + Express
- **Database**: SQLite via `better-sqlite3` (with foreign keys enabled and transactional writes)
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (no frontend frameworks, no external APIs)

## Project Structure

```text
cross-cutting-concerns/
├── server.js
├── package.json
├── database/
│   ├── database.js
│   ├── schema.sql
│   └── seed.js
├── routes/
│   ├── concerns.js
│   ├── questions.js
│   └── decisions.js
├── services/
│   ├── classificationAnalyzer.js
│   └── blueprintGenerator.js
├── public/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── app.js
│       ├── concerns.js
│       ├── questions.js
│       └── blueprint.js
└── data/
    └── architect.db (created automatically on first start)
```

## Windows Installation & Execution

### Prerequisites

- **Node.js** (v18+ or v20+/v22+/v26+ LTS/Current) installed on Windows.
- No Docker, database server, or external services required.

### Run Locally

Open PowerShell or Command Prompt in the project root directory and run:

```powershell
npm install
npm start
```

Then open your browser and navigate to:

```text
http://localhost:3000
```

All data is stored locally in `data/architect.db` and persists across application restarts.
