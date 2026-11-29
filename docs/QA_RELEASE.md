# QA and release gate
## Data
- Verify file hashes and row counts, documented source and redistribution terms; separate World and regional aggregates from country rankings.
- Validate all generated JSON against schema and semantic checks; no NaN/Infinity, duplicates, missing source IDs or zero substitution. Check country years and signed gender gaps. Compare key statistics against source files.
- Reproduce model evaluation or label legacy results as reported; no R² as accuracy. Provisional ranking separate. No direct waste claims from LAYS.
## Application
- `pnpm lint`, `pnpm typecheck`, `pnpm build` after dependency install; implement automated tests for data loader and planner; report exact results. No claim of test/build until run.
- Test 320/390/768/1440 widths; keyboard focus, menu and filters, screen reader labels, contrast, reduced motion, empty/error states, no page horizontal overflow.
- Real country profile → planner → changed budget/stock → consistent costs/coverage. Check zero cases, full-kit constraints and equal-reach comparisons. Verify no misleading labels or fabricated charts.
## Submission
- Publicly accessible application and approved public repo/data/documentation; open links in signed-out browser. README deployment instructions and team names as required by official rules. Confirm mandatory upload fields and cutoff with LMS.
- Single PDF pitch deck <=12 slides, team name/contributor names on title slide. Demo video <=10 MB in accepted format (MP4/MOV/MKV). No late uploads. Internal cutoff earlier than official one. No manipulated public votes.
- Do not publish credentials, contact details, restricted datasets, or unchecked third-party assets. Keep repository private until approval. Record deployment URL, commit, test results and unresolved limitations.
