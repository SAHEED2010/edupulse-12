# Frontend handoff — integration v1

The UI may start now. Do not wait for all Stitch iterations. Freeze the data interface, not the visual design. Use `DESIGN.md` for tokens and `docs/STITCH.md` for page structure; review the overview and planner first, then incrementally refine screen references. Keep implementation in a frontend feature branch.

## Data delivery
- Run from the repository root: `python -m pip install 'jsonschema>=4.23,<5'` then `python analytics/04_export_web_data.py`.
- Output: `web/src/data/generated/education-export.json` (schema version 1.0.0). JSON schema: `contracts/education-export.schema.json`.
- Scope: 2015–2020, coded country/territory observations and coded aggregates. Rows are sparse: absent value means unavailable, not 0. Source IDs and units are attached to every observation. Do not publish unverified derivatives until source terms are reviewed.
- Select latest non-null observation per indicator within selected date range; never align different years by pretending they share a date. Preserve full history within the window. Separate World and other aggregate records from country rankings.
- Priorities: `status=comparable` for all three legacy components present, `provisional` otherwise. No combined ranking between cohorts. Absolute out-of-school burden is not rate. Legacy model benchmarks labelled `reported_cv`; prediction evaluation is `in_sample` or `unlabelled_inference`; residuals suppressed pending proper out-of-fold analysis. If optional baseline CSVs absent, arrays are empty and UI must show unavailable. No resource inefficiency inference from model residuals.

## Screen implementation order
1. Shell, responsive navigation and tokens; overview KPI components and one real country profile. Validate Nigeria 2020 LAYS 5.0383425 and no formal education 23%; out-of-school total is unavailable. World out-of-school 2018: 256,719,700 (not a contemporary estimate).
2. Explorer, filters, priority cohorts and learning views. Tables and charts must read data from the same loader, not hardcoded snapshots. Show units, years, missing states, and methodological notes.
3. Planner and connected flow. Use user-supplied budget, target learners and costs; do not infer actual inventory from country data. Calculation engine separate from UI. Refer to RESOURCE_PLANNER.md for acceptance tests.
4. Mobile, keyboard focus, empty/error states, production build. Stitch is a visual reference, not production code. Review screenshot deltas without changing the API contract.

## Human handoff
Use short task cards, not full conversation transcripts. Designer posts screen reference + changed design tokens + interaction states. Data engineer posts schema version + export command + counts + test results + known limitations. Frontend engineer posts branch/PR + screen route + screenshots + test/build status. Contract changes require agreement; otherwise continue independently. Escalate blockers immediately.

## Local verification
The supplied workspace produced 205 entities (204 countries/territories and one aggregate), 7,497 non-null observations, 201 priorities (106 comparable, 95 provisional), 3 reported CV records, 188 predictions (164 in-sample, 24 unlabelled). Four unittest tests passed, schema validation passed, and repeated exports matched SHA-256 cbf77bbcee2f77591e43dcec66cf5239a76b1ef184472e4da377761ba6d770a2. Original model outputs were serialized, not retrained. Remote main previously lacked Python/model files and web scaffolding; this handoff is tested against the local supplied archive, not a verified fresh remote clone. No frontend build was run.
