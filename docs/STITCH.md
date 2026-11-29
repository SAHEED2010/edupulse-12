# Google Stitch — screen generation and frontend handoff
Use https://stitch.withgoogle.com/ in one shared project. No direct Stitch project was created by this handoff. Upload/paste root DESIGN.md as the source of truth and use the prompt below. Use SYSTEM.md and REQUIREMENTS.md for functionality. Do not paste private source datasets, secrets, or teammate contact details into design tools.

## First generation prompt
Design EduPulse 12, a public educational resource decision-support platform for NGOs and education planners, not an LMS. Follow DESIGN.md exactly. Generate the desktop 1440px Global Overview first and a 390px mobile counterpart. Establish persistent navigation, accessible typography, chart/table primitives, historical year and provenance labels, and a clear path from education gaps to planning. Use actual historical examples only: World out-of-school 256.7M (2018); unweighted country-code average LAYS 7.81 years (2020); unweighted country-code average without formal education 10.54% (2020). Master 1,069 entity-year records 2015–2020; 205 codes including aggregates/special codes. For other examples, show missing state or explicitly labelled mock data, never invent real figures. No auth, billing or student dashboard. Do not generate unrelated features. Keep the same design system for every next screen. Generate design references, not production code assumptions.

## Screen sequence
1. `/dashboard` — overview with historical KPIs, education access comparison, research findings and clear links to explore/planner.
2. `/planner` — split inputs/results; target learners, budget, books per learner, suitable stock and inclusive costs; compare new-only, reuse-only and mixed; equal-reach savings, unmet demand, remaining budget, assumptions. See RESOURCE_PLANNER.md. Mobile single column.
3. `/explore` — searchable table, year/indicator controls, null state and profile links. Map optional; don't invent geography.
4. `/explore/[code]` — profile, observation years, provenance, gender gaps, history, coverage and planner CTA; mobile design.
5. `/priorities` — complete and provisional cohorts separated, contribution breakdown, count vs rate distinction.
6. `/learning` — observed vs estimated, reported CV benchmarks, feature importance and model limitations. R² is not accuracy; do not portray in-sample residuals as measured waste.
7. `/methodology` — sources, methods, definitions, assumptions and limitations.
8. `/` — editorial landing page, one primary CTA, no fictional endorsements or claims.

Follow-up prompt: Preserve existing approved navigation, layout, tokens and component language. Generate the next named screen within this project using the requirements above. Include loading, empty and invalid-input states where relevant. Keep mobile and keyboard-accessibility in mind. Reuse components; no unrelated features.

## Handoff acceptance
Approve overview and planner first, then remaining screen references. Export screenshots/code references and any updated design rules. Review contrast, 320/390/768/1440 widths, real data labels and realistic actions. Store permitted assets in `docs/design/` and update DESIGN.md only with agreed changes. Frontend agent translates into reusable React components, not a blind copy of exported HTML. No screens are generated yet.
