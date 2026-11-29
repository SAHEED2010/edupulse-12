# A02/A03 research candidate — local review package
Copy analytics files into the repository without replacing baseline scripts. Install requirements-research-v2.txt and the existing requirements-export.txt. From repo root:

```
python analytics/06_reproduce_and_evaluate.py --root analytics/01_Raw_Data --output research-local
python analytics/08_compare_models.py --raw analytics/01_Raw_Data
python analytics/07_export_research_v2.py --root . --research research-local --output web/src/data/generated/education-export.json
```
Set EDUPULSE_RAW to the raw directory and EDUPULSE_ROOT to repository root, then run `python -m unittest discover -s analytics/tests -p test_research_v2.py -v`.
11 tests passed locally using mounted copies of the datasets, baseline exporter and schema. Comparison is exploratory; Ridge remains fixed candidate. Cross-sectional latest observations can span different years. Absolute out-of-school count favors larger populations. No priority tiers assigned; unavailable predictions omitted under v1 schema. No public data redistribution approval; generated data excluded from this code package. Frontend integration and remote CI not verified. No remote changes made.
