# MVP requirements
Status: proposed acceptance baseline. Priority P0 is required for the coherent demo; P1 only if time allows.

| ID | Feature | Acceptance criteria |
|---|---|---|
| R01 P0 | Overview | Display supplied historical World 2018 out-of-school aggregate, 2020 unweighted country-code LAYS and formal-education means with dates/scope; no invented trend or current claims. |
| R02 P0 | Explorer | Search entity, select indicator/year, show source, units, missing values and comparable records; choose profile. |
| R03 P0 | Profile | Show latest available indicator years independently, history if present, gender gap definition, coverage, and planner link. No automatic local need estimate. |
| R04 P0 | Priorities | Display approved complete cohort separately from incomplete/provisional records; disclose three legacy components and counts vs rates, show score and contributing indicators. |
| R05 P0 | Learning | Display observed and estimated LAYS separately, reported CV metrics and limitations; only approved out-of-fold residuals for comparative benchmarking; legacy in-sample output explicitly labelled or withheld. |
| R06 P0 | Planner | Enter intended learners, budget, books per learner, suitable reusable stock and inclusive unit costs. Compare new-only and optimized mixed scenarios, show unmet demand, costs and assumptions. |
| R07 P0 | Methodology | Show sources, dates, definitions, exclusions, model limitations, planner formula and licence status; links when approved. |
| R08 P0 | Landing/navigation | Clear product purpose, one CTA, consistent responsive nav, keyboard access and no auth. |
| R09 P1 | Export | Download intervention plan as JSON/CSV or printable view including inputs and assumptions. |
| R10 P1 | Map/compare | Optional map with accurate geometry and no-data states; side-by-side country compare. |

## Non-goals
Student LMS, tutoring, marketplace, real school inventory, actual funding eligibility, accounts, payments, live national forecasts, autonomous policy decisions, real-world emissions reduction claims.

## Demo acceptance
An evaluator can start at overview, inspect one documented country profile, see the limitations, open planner, change cost/stock/budget, compare feasible scenarios, and understand the provenance and assumptions. All P0 routes accessible and meaningful on desktop/mobile; no fabricated values. If deadline compresses, combine views rather than ship disconnected pages.
