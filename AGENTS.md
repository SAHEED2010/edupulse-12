# Agent operating contract

## Read before editing
1. `PRODUCT.md`, `CONTEXT.md`, `SYSTEM.md` and `docs/REQUIREMENTS.md` for scope and architecture.
2. `docs/DATA_CONTRACT.md`, `docs/DATA_INVENTORY.md`, `docs/METHODOLOGY.md` for data work.
3. `DESIGN.md` and `docs/STITCH.md` for UI or Stitch work.
4. `docs/RESOURCE_PLANNER.md` for calculations; `docs/TASKS.md` and `docs/QA_RELEASE.md` for delivery.
5. `docs/STATUS.md`, `docs/WORKFLOW.md`, `docs/DECISIONS.md` for accepted/proposed decisions. The original proposal is in `docs/reference/`.

## Non-negotiables
- Preserve team-provided Python scripts, notebooks and baseline exports; make corrections in separate versioned files or reviewed diffs. Never silently overwrite or regenerate baseline artifacts.
- No invented numbers, fabricated sources, or fake testimonials. Show observation year, source, units and observed/estimated/scenario status. Missing is null, never zero. Historical data is not live.
- Never call model R² accuracy. Never interpret a residual as actual resource waste. Never present scenario estimates as real-world impact. Separate incomplete rankings and aggregates. Do not rank the World as a country.
- No auth, database, billing, chatbot, live Python API or unrelated features unless a reviewed decision changes scope.
- Do not make changes to remote repositories, permissions, deployment or public data distribution without team approval. Keep secrets out of commits and generated artifacts.
- Use accessible components, keyboard navigation, responsive layouts, reduced motion and no unnecessary UI libraries. Follow DESIGN.md, not generated Stitch HTML blindly.
- Small reviewable changes: identify task and files, implement, run relevant checks, report exact commands/results and blockers. Update docs when contracts change. No claimed tests that did not run.

## Agent boundaries
Frontend agent: screens, component system, integration using contracts; no rewriting analytics.
Data agent: cleaning, validated exports, modelling and provenance; no frontend redesign.
Planner agent: pure TypeScript calculations and tests; do not derive local stock or demand from national statistics.
Integration/release agent: coordinate versions, QA, deploy only after approval; protect unrelated changes.

## Definition of done
Acceptance criteria met, relevant tests passed, no fabricated data, documentation synchronized, no unauthorized publication. If blocked, report evidence and the smallest next step.
