# EduPulse 12

Historical education evidence and hypothetical textbook resource planning for SDG 12. Next.js provides the working prototype; Streamlit provides the research dashboard. Both consume the revised A03 export.

## Reproduce locally

Use Python 3.12, Node 22 and pnpm 12.23.0. From the repository root, create and activate a Python virtual environment, then run:

```sh
python -m pip install -r analytics/requirements-export.txt -r analytics/requirements-research-v2.txt -r streamlit/requirements.txt
python analytics/06_reproduce_and_evaluate.py --root analytics/01_Raw_Data --output research-local
python analytics/07_export_research_v2.py --root . --research research-local --output research-local/education-export.json
python analytics/07_export_research_v2.py --root . --research research-local --output web/src/data/generated/education-export.json
python analytics/09_package_model.py --raw analytics/01_Raw_Data --output research-local/model
```

Use only authorized inputs listed in [data inventory](docs/DATA_INVENTORY.md).

In separate terminals, start the applications:

```sh
python -m streamlit run streamlit/app.py
```

```sh
cd web
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:8501 and http://localhost:3000 respectively.

## Verification

From web/, run pnpm lint, pnpm typecheck, pnpm test and pnpm build. Research verification is defined in .github/workflows/research.yml. See [release gate](docs/QA_RELEASE.md), [model card](docs/MODEL_CARD.md) and [impact assessment](docs/IMPACT_ASSESSMENT.md).

## Interpretation and publication

The education data cover 2015–2020. Priority scores are comparative indices, not funding decisions. Model estimates are not forecasts or evidence of waste. Planner results are hypothetical, not measured environmental impact.

The repository is public by owner decision. Dataset and derivative redistribution rights remain unverified; public deployment and further distribution require approval. Do not commit credentials or personal details.
