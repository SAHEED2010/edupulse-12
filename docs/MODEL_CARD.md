# Research v2 model card
Fixed Ridge alpha=10, median imputation with missingness indicators and standard scaling. Nine historical education features; out-of-school count is log10(max(count,1)) before the fitted pipeline. At least three features required. Latest available values are independently selected from 2015–2020; years can differ. Target: learning-adjusted years of schooling.

Run from repository root after installing research requirements:
```sh
python analytics/09_package_model.py --raw analytics/01_Raw_Data --output research-local/model
```
Outputs: model.joblib, model_metadata.json, evaluation_metrics.json. Metadata records input hashes, versions, feature order and artifact hash. The full-fit artifact is for inference, not the source of held-out scores. Five-fold OOF metrics are computed separately. Packaging verifies serialization roundtrip and agreement with unlabelled A03 predictions.

Not a forecast, causal estimate, waste measurement or policy eligibility tool. Country-level data cannot establish school-level needs. Missingness and geographic dependence limit generalization. Only load trusted joblib files; deserialization can execute code. Keep generated artifacts local pending redistribution authorization.
