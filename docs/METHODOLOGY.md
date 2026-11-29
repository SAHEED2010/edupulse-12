# Research methodology and outstanding corrections
The official education track asks for global access, learning quality, out-of-school population and gender-parity analysis that informs sustainable resource use and retention. The supplied four CSVs do not measure textbook stock, costs, actual waste, resource consumption, expected schooling years, or direct transition rates. These gaps must be documented rather than inferred.

## Baseline evidence
Supplied World aggregate 2018: 129,200,260 male + 127,519,440 female = 256,719,700 out of school. 2020 unweighted mean LAYS among 173 three-letter-code records: 7.8134 years. 2020 unweighted mean no formal education among 166 three-letter-code records: 10.5422%. These are historical file-derived statistics, not population-weighted global means. Verify provenance before publication. Master table: 1,069 rows, 205 codes, 2015–2020; zero complete all-column rows. Code coverage is not sovereign country count. No complete exact-year overlap across all four sets in earlier audit; 106 entities with data in all four since 2015 when years allowed to differ.

## Priority baseline
Existing script uses min-max normalized learning deficit, no-formal share and log10 out-of-school count; mean of available components ×100; tiers <=40 moderate/low, >40–65 high, >65 critical. 201 records, 106 with all three, 66 with two, 29 with one. This is an exploratory score. Compare complete cases separately; do not rank provisional against complete. Add age-specific rates only with valid denominator. Gender gap is currently separate. Document normalization cohort, weights and sensitivity; verify aggregation exclusion.

## ML baseline
Reported CV: Random Forest tuned R² .744, MAE 1.005, RMSE 1.264; Ridge .744/1.015/1.266; Gradient Boosting .734/1.051/1.290. Exported predictions fitted on all labelled training rows include in-sample estimates. These metrics have not been independently reproduced for this handoff. Correct benchmarking using out-of-fold predictions, compare simple baseline, document splits and preprocessing, avoid temporal leakage and aggregate entities, verify hyperparameter selection. A residual is observed minus estimated LAYS, not resource inefficiency or waste. Do not claim causal effect or prospective accuracy.

## External research candidates (not imported or approved)
World Bank HCI+ https://github.com/worldbank/HCI-Plus (expected schooling and LAYS); UNESCO UIS https://databrowser.uis.unesco.org/ (rates and outcomes); UN SDG 12.8 metadata https://unstats.un.org/sdgs/metadata/?Target=12.8 (curriculum integration); World Bank SDI Nigeria https://microdata.worldbank.org/catalog/2752 (historical school resources); Read@Home https://www.worldbank.org/en/brief/2025/01/23/read-at-home (intervention evidence). Verify exact variables, licence, year and coverage before use. Do not merge unrelated observation levels. SDG 12.2, 12.5, 12.8 are target alignment, not proof of impact.

## Validation work
Recreate missing standalone prep script from notebook only after checking exact inputs; retain baseline. Re-run EDA and ML in isolated branch, compare outputs and document differences. Use measured evidence for conclusions, transparent scenario inputs for planner. No claim that low learning means resources wasted.
