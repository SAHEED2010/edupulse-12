# EduPulse 12 — System architecture
Status: accepted direction (Python + Next.js); detailed contracts are proposed v1. Scope: hackathon MVP, not production policy automation.

## Purpose and users
Primary user: an NGO or education planning officer deciding where to investigate need and how to supply learning materials under a budget. Secondary users: education authorities and researchers. No student accounts or individual risk scores.

## Logical architecture
```mermaid
flowchart TD
  A[Official raw education CSVs] --> B[Python preparation and validation]
  E[Optional licensed external indicators] --> B
  B --> C[EDA, priority assessment, learning regression]
  C --> D[Versioned JSON exports with provenance]
  D --> F[Next.js data loader and runtime validation]
  F --> G[Overview, explorer, profiles, priorities, learning]
  G --> H[Resource planner: user supplied demand and constraints]
  H --> I[Pure TypeScript scenario engine]
  I --> J[Comparison and intervention summary]
  F --> K[Methodology and sources]
```
Python runs offline; no request-time inference for MVP. Next.js loads exports from its own versioned generated-data directory; static read-only pages may be pre-rendered. Client components are reserved for filters, comparisons, charts and planner interactions. No database or API service required. If live inference becomes necessary, document a separate API decision and validation plan first.

## Boundaries
- `analytics/01_Raw_Data`: immutable team input (local only until permissions clear).
- `analytics/02_Cleaned_Data`: team-provided cleaned data and outer-joined master table.
- `analytics/03_Analysis`, `05_Models`: baseline exports; preserve existing content.
- `analytics/04_export_web_data.py`: planned deterministic bridge; validate output against contracts and fail on invalid schema. Do not invent missing years or indicators.
- `contracts/`: canonical exchange schema and version.
- `web/src/data/generated`: generated runtime artifacts; no secrets; publish only if permitted.
- `web/src/lib`: data access, validation, calculations; `web/src/features`: feature-specific UI and orchestration; `web/src/components`: shared UI, chart and layout primitives.

## User flow
Overview → explore → country profile → understand needs and coverage → plan intervention → compare feasible options → review assumptions and results. Priorities and learning pages are supporting views, not separate products. Methodology is reachable everywhere. Country choice is context only, never a source of local learner demand or reusable stock.

## Routes
`/` landing; `/dashboard` overview; `/explore` explorer; `/explore/[code]` profile; `/priorities` priority intelligence; `/learning` model insights; `/planner` resource planning with impact; `/methodology` sources and limitations. Consolidate if necessary without breaking the end-to-end journey.

## Data lifecycle
Immutable inputs → validated cleaned tables → baseline/approved analysis → schema-versioned exports → validated presentation. Each observed indicator keeps its own year. Keep World and regional totals separate; retain documented identifiers such as OWID_KOS, and never assume every 3-letter code is a sovereign state. Nulls remain null. Avoid combining differing years as contemporaneous evidence.

## Nonfunctional requirements
Responsive down to 320px, keyboard accessible, contrast WCAG AA target, clear data gaps, no horizontal page overflow. No credentials in browser bundles. Reproducible source manifests, exact units, deterministic exports, pure tested planner functions. Public read-only deployment on Vercel only after data publication approval.

## Delivery gates
G0 foundation (this handoff); G1 approved design and contract + one real profile from validated exports; G2 explorer/priorities/learning and planner with tests; G3 integrated demo, documentation, production build and public link verification; G4 final submission (12-slide maximum PDF, demo <=10 MB, public permitted artifacts). Exact deadline and mandatory upload fields need organizer confirmation. No screens are approved or implemented yet.
