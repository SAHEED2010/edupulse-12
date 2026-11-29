# EduPulse 12 research dashboard
Run from repository root with Python 3.11 or 3.12.

```sh
python -m pip install -r analytics/requirements-research-v2.txt -r analytics/requirements-export.txt -r streamlit/requirements.txt
python analytics/06_reproduce_and_evaluate.py --root analytics/01_Raw_Data --output research-local
python analytics/07_export_research_v2.py --root . --research research-local --output research-local/education-export.json
python -m streamlit run streamlit/app.py
```

Set EDUPULSE_EXPORT to override the export path. Tests also use EDUPULSE_SCHEMA. The dashboard shares the A03 methodology with Next.js. No generated data should be committed or publicly deployed before licensing review. The SDG 12 page explains scenario interpretation, not measured environmental outcomes.
