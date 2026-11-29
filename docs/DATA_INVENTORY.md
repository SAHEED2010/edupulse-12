# Data inventory and provenance

Sources: authorized team Drive, original uploaded Step 3/4 bundle, and team proposals. Original publisher metadata and redistribution licences require review; local possession is not permission to publish. The dictionary workbook is included unchanged but not content-audited in this handoff. Three copied cleaned filenames had ` (1)` removed to match script expectations; bytes preserved.

| Path | Rows (CSV) | Bytes | SHA-256 |
|---|---:|---:|---|
| `analytics/01_Raw_Data/basic_edu_share.csv` | 468 | 13631 | `b8eb2713d53ea41a86d7ec2752e88cdda1cd723ce1a0c307eb68d8d6d5eef8ff` |
| `analytics/01_Raw_Data/gender_edu_gap.csv` | 9228 | 472296 | `494a9610699d7cadd231501ef973f736b08e9c1c0aacc4a6ef541c29ef25b4de` |
| `analytics/01_Raw_Data/learning_adjusted_years.csv` | 637 | 17150 | `d2025837479e5d7195f020dc25014810577cee957bee3f97712bdde6007c5e9c` |
| `analytics/01_Raw_Data/out_of_school_children.csv` | 2580 | 87534 | `8a5a65901e9d174c11b834f2cab7dbc02be1d54c67d8f043ab5b579fbab021a3` |
| `analytics/02_Cleaned_Data/Dataset_Inventory_and_Dictionary.xlsx` | — | 10369 | `3c98247567d6ce9abcce09bbd952e76cf5463a3950ec7517755feaaa4c703924` |
| `analytics/02_Cleaned_Data/basic_edu_share_cleaned.csv` | 468 | 24326 | `0a47c2d694b003b738a54615013df4872949343ad09d25d89283c76e4e8dee8d` |
| `analytics/02_Cleaned_Data/gender_edu_gap_cleaned.csv` | 9228 | 962923 | `ad12e0f8d22d8b0475f64775a26643af9ea5b6f32b009f1b39eb4c334392e636` |
| `analytics/02_Cleaned_Data/learning_adjusted_years_cleaned.csv` | 637 | 28911 | `0c9cfd5c586e13d691dcfbf7a5d3efa0f1a6b5fb488dfa5be21a0ade39adc6be` |
| `analytics/02_Cleaned_Data/master_education_2015_2020_countries.csv` | 1069 | 109068 | `d1c91d8037c157073723768d04b2af10906a3c3932b9cbd767bef1be43536481` |
| `analytics/02_Cleaned_Data/out_of_school_children_cleaned.csv` | 2580 | 218064 | `17ca781bd89fabb52b641541b63563abd87326a249e6e640d183d7d9d5d1a5af` |
| `analytics/02_eda_and_priority_model.py` | — | 6714 | `6410797d52e3c71072639efbc05d0854201fd8746ab1488dc798316c339ada0e` |
| `analytics/03_Analysis/country_priority_ranking.csv` | 201 | 31652 | `4ae0799e8881d6b3e4915e4e8b81da2f62b58d7417bf8a5b6994fb70eed33439` |
| `analytics/03_ml_model_training.py` | — | 9009 | `02547e3b0e750c359f62a3f7758918e627779e9e2621809244a6c35aa0f7b5d7` |
| `analytics/05_Models/feature_importances.csv` | 26 | 1098 | `0fc1f891395cddcdf3e3adb905d10af11685bf913a0dd530ed33e7711c009af3` |
| `analytics/05_Models/improved_country_model_outputs.csv` | 188 | 33769 | `e1e24dcbc3e2b81a9b8f97315a9bcd0a43178ee52e50b4b91c614e534ce9f924` |
| `analytics/05_Models/model_cv_benchmark.csv` | 3 | 145 | `939953f1a2a024d551882235ef3488ed6520c4ceafadfae710738cd370f5d31f` |
| `analytics/EduPulse_12_EDA_and_Pipeline.ipynb` | — | 11567 | `d2055d6e150c5bf62d38efd96f2e89bc2f723510833d73c77826c6bc75f504a9` |
| `analytics/EduPulse_12_Trained_ML_Model.ipynb` | — | 14275 | `5b20497de92cca2a57e0c38cf77e7436ad55f684b12c83367ef8145c4992c8e6` |

## Acquisition
Request authorized copies from the team; match filenames and SHA-256 values above. Do not publish unreviewed source links or datasets.

Baseline ZIP: eight original files extracted at the same relative locations under analytics/. Original scripts/notebooks and CSV outputs unchanged. Original standalone cleaning script and trained joblib model are not supplied. The notebook contains cleaning logic; extraction/reproduction is a future task. Do not treat outputs as independently validated.
