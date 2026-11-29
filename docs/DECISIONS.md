# Architecture decisions
| ID | Status | Decision and reason |
|---|---|---|
| ADR-001 | User accepted; team review | Python + Next.js, rather than Streamlit, to preserve analytics and give frontend ownership. |
| ADR-002 | Proposed | Offline JSON exports, no live FastAPI; simplest deployment given precomputed data. |
| ADR-003 | Proposed | One repo, `analytics/` and `web/`; avoid monorepo tooling overhead. |
| ADR-004 | Proposed | Preserve original filenames and bytes, normalize only copied cleaned filenames; keep legacy analytics outputs unchanged. |
| ADR-005 | Proposed | Resource planner as flagship; no claims beyond estimated scenarios. |
| ADR-006 | Proposed | One restrained forest accent, Geist/Geist Mono, design-first with Stitch; team to review. |
| ADR-007 | Proposed | Complete and provisional scores separated; historical observations retain years. |
| ADR-008 | Required release gate | Do not publish source or derivative datasets until licences and permissions verified. |

Change decisions by documenting context, alternatives, choice, trade-offs and reviewer approval. No database/auth/live inference unless justified by requirements.
