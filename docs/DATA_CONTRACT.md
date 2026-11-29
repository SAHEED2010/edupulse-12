# Python → Next.js data contract (proposed v1)
Canonical schema: `contracts/education-export.schema.json`. No exports have been generated yet. Review with data agent before implementation.

## Export manifest
One `education-export.json` initially (split by file only if needed) in `web/src/data/generated/`. Root: `schemaVersion`, `methodologyVersion`, `sources`, `entities`, `observations`, `priorities`, `modelMetrics`, `predictions`. All records keyed by entity code, not display name. Separate aggregates using `entityType`; non-ISO codes retained when documented. Use UTF-8 JSON, deterministic ordering, no NaN/Infinity, null for unavailable, no dates invented. Source IDs resolve to manifest records with title, URL and licence status. No public export until licences approved.

## Observations
Long format `{entityCode, indicator, year, value, unit, sourceId, kind}`. `year` integer or null only if truly unknown; `kind` observed/predicted/scenario, but historical export observations are observed only. Use canonical IDs: `learning_adjusted_years`, `no_formal_edu_pct`, `some_formal_edu_pct`, `oos_total_count`, `oos_male_count`, `oos_female_count`, `oos_female_share_pct`, `primary_ner_female`, `primary_ner_male`, `primary_gender_gap_pp`, `secondary_ner_female`, `secondary_ner_male`, `secondary_gender_gap_pp`, `tertiary_ger_female`, `tertiary_ger_male`, `tertiary_gender_gap_pp`. Units: years, percent, persons, percentage_points. Gender gap = female minus male; gross enrolment can exceed 100%. Latest profile chooses last nonnull per indicator within explicit window. Never overwrite history with latest snapshot.

## Priority
`{entityCode, score, tier, available, required, status, components}` where status is comparable/provisional/unavailable. Score 0–100 or null; required 3 in legacy, components `learning_deficit_norm`, `no_formal_edu_norm`, `oos_burden_norm` each 0–1 or null. Complete cohort only for comparable ranks; provisional shown separately. This index is not a measured probability. Gender gaps remain separately displayed until revised index approved. Absolute counts measure scale, not rate. Include methodology version in export root; if weights/normalization change, regenerate all related records.

## Model
`modelMetrics`: `{model, r2, maeYears, rmseYears, evaluation}`. `predictions`: `{entityCode, observedYears, observedYear, estimatedYears, evaluation, residualYears}`. Evaluation `reported_cv`, `in_sample`, `out_of_fold`, or `unlabelled_inference` as applicable; residual null if target unavailable or estimate not comparable; legacy in-sample residuals must not power priority recommendations. No claim of future forecast.

## Validation
Unique entity codes, unique observation (code,indicator,year,kind), referential integrity, nulls preserved, nonnegative counts, percent 0–100 except gross enrolment ratios, signed percentage point gaps, finite numbers, no aggregate priority rows, scores 0–100 and coverage consistency. JSON Schema handles shapes; exporter tests enforce semantics. UI loader must validate rather than silently substitute sample data. Fail with actionable message on incompatible schemaVersion. Include source licence and retrieval notes in inventory. Runtime TypeScript types should mirror schema and Zod or equivalent validator; schema alone does not implement UI.
