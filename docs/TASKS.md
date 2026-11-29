# Execution backlog
Current state: foundation package prepared; no screens, approved exports or remote deployment. Keep tasks independent and coordinate via data contract.

| ID | Owner | Dependency | Acceptance |
|---|---|---|---|
| F01 | Team lead | None | Agree architecture, scope and repo namespace; initialize remote privately; verify publication permission. |
| D01 | Frontend/design | F01 or local pack | Generate overview + planner in Stitch with DESIGN.md; team approve before other screens. |
| D02 | Frontend/design | D01 | Generate remaining screens and mobile variants; hand off references and reusable primitives. |
| A01 | Analytics | Foundation | Confirm provenance, licences and entity classification; review dictionary workbook; preserve source files. |
| A02 | Analytics | A01 | Extract standalone prep and rerun reproducibly in branch; verify master and missing data. |
| A03 | Analytics | A02 | Correct priority coverage, score interpretation and ML OOF evaluation; keep baseline. |
| B01 | Integration | A01 | Agree v1 schema; build deterministic export script and tests, preserve nulls/years. |
| W01 | Frontend | F01 | Install dependencies, commit lockfile, verify skeleton build; implement nav after design approval. |
| W02 | Frontend | B01,D01 | Render one real country profile from validated export; then overview/explorer. |
| P01 | Engineering | RESOURCE_PLANNER.md | Implement pure TS engine with boundary tests; integrate after design review. |
| W03 | Frontend | A03,B01,D02 | Priorities, learning and methodology; suppress unapproved claims. |
| W04 | Frontend | P01,W02 | Connect country profile → planner → scenario review, optional export. |
| Q01 | Integration | W03,W04 | Accessibility, responsive, data validation, build and demo checks. |
| R01 | Team | Q01 | Public deployment and artifacts only after licence review; final PDF <=12 slides and video <=10 MB. |

Parallel now: D01 (designer), A01/A02 (data), B01/P01 (engineering). No need to wait for every screen before data contract work. Do not implement full UI before design agreement. Confirm exact deadline and team availability; reserve time for release and sleep; reduce scope if needed.
