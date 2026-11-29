"""
EduPulse 12 — Script 03: Improved Machine Learning Model & Learning Conversion Gap Scorer
Team: The-Psych
Hackathon Track: 10Alytics Education Track & SDG 12
"""

import os
import joblib
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import Ridge
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.model_selection import KFold, cross_val_predict
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score


def resolve_input_path(filename: str) -> str:
    """Locate raw CSV in 01_Raw_Data/ first, falling back to current directory."""
    raw_path = os.path.join("01_Raw_Data", filename)
    if os.path.exists(raw_path):
        return raw_path
    if os.path.exists(filename):
        return filename
    raise FileNotFoundError(f"Could not find {filename} in 01_Raw_Data/ or current folder.")


def only_countries(df: pd.DataFrame) -> pd.DataFrame:
    return df[(df["Code"].notnull()) & (df["Entity"] != "World")].copy()


def latest_in_window(df: pd.DataFrame, cols: list, prefix: str) -> pd.DataFrame:
    sub = df[df["Year"].between(2015, 2020)].dropna(subset=cols, how="all").sort_values("Year")
    lat = sub.groupby(["Entity", "Code"], as_index=False).tail(1)[["Entity", "Code", "Year"] + cols]
    ren = {c: f"{prefix}_{c}" for c in cols}
    ren["Year"] = f"{prefix}_year"
    return lat.rename(columns=ren)


def train_and_score():
    os.makedirs("04_Charts", exist_ok=True)
    os.makedirs("05_Models", exist_ok=True)

    # Load ONLY the 4 raw datasets
    basic = pd.read_csv(resolve_input_path("basic_edu_share.csv"))
    gender = pd.read_csv(resolve_input_path("gender_edu_gap.csv"))
    lays = pd.read_csv(resolve_input_path("learning_adjusted_years.csv"))
    oos = pd.read_csv(resolve_input_path("out_of_school_children.csv"))

    b_c = only_countries(basic).rename(
        columns={
            "Share of population with no formal education, 1820-2020": "no_formal_pct",
            "Share of population with some formal education, 1820-2020": "some_formal_pct",
        }
    )

    g_c = only_countries(gender).rename(
        columns={
            "Combined total net enrolment rate, primary, female": "prim_f",
            "Combined total net enrolment rate, primary, male": "prim_m",
            "Combined total net enrolment rate, secondary, female": "sec_f",
            "Combined total net enrolment rate, secondary, male": "sec_m",
            "Combined gross enrolment ratio for tertiary education, female": "tert_f",
            "Combined gross enrolment ratio for tertiary education, male": "tert_m",
        }
    )
    g_c["prim_gap_pp"] = g_c["prim_f"] - g_c["prim_m"]
    g_c["sec_gap_pp"] = g_c["sec_f"] - g_c["sec_m"]
    g_c["tert_gap_pp"] = g_c["tert_f"] - g_c["tert_m"]
    g_c["abs_prim_gap_pp"] = g_c["prim_gap_pp"].abs()
    g_c["abs_sec_gap_pp"] = g_c["sec_gap_pp"].abs()

    l_c = only_countries(lays).rename(columns={"Learning-Adjusted Years of School": "lays"})

    o_c = only_countries(oos).rename(
        columns={
            "Out-of-school children, adolescents and youth of primary and secondary school age, male (number)": "oos_m",
            "Out-of-school children, adolescents and youth of primary and secondary school age, female (number)": "oos_f",
        }
    )
    o_c["oos_total"] = o_c["oos_m"] + o_c["oos_f"]
    o_c["log_oos_total"] = np.log10(o_c["oos_total"].clip(lower=1))
    o_c["oos_female_share_pct"] = np.where(
        o_c["oos_total"] > 0, (o_c["oos_f"] / o_c["oos_total"]) * 100.0, np.nan
    )

    m_lat = (
        latest_in_window(l_c, ["lays"], "lays")
        .merge(latest_in_window(b_c, ["no_formal_pct", "some_formal_pct"], "basic"), on=["Entity", "Code"], how="outer")
        .merge(latest_in_window(o_c, ["oos_total", "log_oos_total", "oos_female_share_pct"], "oos"), on=["Entity", "Code"], how="outer")
        .merge(
            latest_in_window(
                g_c,
                [
                    "prim_f", "prim_m", "prim_gap_pp", "abs_prim_gap_pp",
                    "sec_f", "sec_m", "sec_gap_pp", "abs_sec_gap_pp",
                    "tert_f", "tert_m", "tert_gap_pp",
                ],
                "gender",
            ),
            on=["Entity", "Code"],
            how="outer",
        )
    )

    feature_cols = [
        "basic_no_formal_pct",
        "basic_some_formal_pct",
        "oos_log_oos_total",
        "oos_oos_female_share_pct",
        "gender_prim_f",
        "gender_prim_m",
        "gender_abs_prim_gap_pp",
        "gender_sec_f",
        "gender_sec_m",
        "gender_abs_sec_gap_pp",
        "gender_tert_f",
        "gender_tert_m",
        "gender_tert_gap_pp",
    ]

    for col in feature_cols:
        m_lat[f"isna_{col}"] = m_lat[col].isnull().astype(int)

    all_features = feature_cols + [f"isna_{c}" for c in feature_cols]

    model_df = m_lat.dropna(subset=["lays_lays"]).copy()
    model_df = model_df[model_df[feature_cols].notnull().sum(axis=1) >= 3].reset_index(drop=True)

    X = model_df[all_features]
    y = model_df["lays_lays"]

    cv = KFold(n_splits=5, shuffle=True, random_state=42)

    candidates = {
        "Random Forest (Tuned)": Pipeline([
            ("imp", SimpleImputer(strategy="median")),
            ("model", RandomForestRegressor(n_estimators=400, max_depth=5, min_samples_leaf=3, random_state=42)),
        ]),
        "Ridge Regression": Pipeline([
            ("imp", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
            ("model", Ridge(alpha=10.0)),
        ]),
        "Gradient Boosting": Pipeline([
            ("imp", SimpleImputer(strategy="median")),
            ("model", GradientBoostingRegressor(n_estimators=150, learning_rate=0.04, max_depth=3, min_samples_leaf=4, random_state=42)),
        ]),
    }

    results = []
    preds_dict = {}
    for name, pipe in candidates.items():
        oof = cross_val_predict(pipe, X, y, cv=cv)
        preds_dict[name] = oof
        results.append({
            "Model": name,
            "CV_R2": round(r2_score(y, oof), 3),
            "CV_MAE_yrs": round(mean_absolute_error(y, oof), 3),
            "CV_RMSE_yrs": round(root_mean_squared_error(y, oof), 3),
        })

    res_df = pd.DataFrame(results).sort_values(["CV_R2", "CV_MAE_yrs"], ascending=[False, True]).reset_index(drop=True)
    res_df.to_csv("05_Models/model_cv_benchmark.csv", index=False)

    best_name = res_df.iloc[0]["Model"]
    best_pipe = candidates[best_name]
    best_pipe.fit(X, y)

    rf_interp = candidates["Random Forest (Tuned)"]
    rf_interp.fit(X, y)
    fi = pd.Series(rf_interp.named_steps["model"].feature_importances_, index=all_features).sort_values(ascending=False)
    fi.reset_index().rename(columns={"index": "feature", 0: "importance"}).to_csv("05_Models/feature_importances.csv", index=False)

    score_mask = m_lat[feature_cols].notnull().sum(axis=1) >= 3
    m_lat["predicted_lays"] = np.nan
    m_lat.loc[score_mask, "predicted_lays"] = np.round(best_pipe.predict(m_lat.loc[score_mask, all_features]), 2)
    m_lat["learning_conversion_gap_yrs"] = (m_lat["lays_lays"] - m_lat["predicted_lays"]).round(2)

    joblib.dump(best_pipe, "05_Models/improved_lays_model.joblib")
    m_lat.to_csv("05_Models/improved_country_model_outputs.csv", index=False)

    # Diagnostic Chart
    fig, axes = plt.subplots(1, 2, figsize=(13, 5.2))
    fig.patch.set_facecolor("white")

    best_oof = preds_dict[best_name]
    axes[0].scatter(y, best_oof, color="#1B4965", alpha=0.75, edgecolors="white", s=45)
    lims = [min(y.min(), best_oof.min()) - 0.5, max(y.max(), best_oof.max()) + 0.5]
    axes[0].plot(lims, lims, linestyle="--", color="#C05621", linewidth=1.8, label="Perfect Fit (y = x)")
    axes[0].set_xlim(lims)
    axes[0].set_ylim(lims)
    axes[0].set_xlabel("Actual Learning-Adjusted Years")
    axes[0].set_ylabel("5-Fold CV Predicted Years")
    axes[0].set_title(
        f"{best_name}: Actual vs. CV Predicted (R2={res_df.iloc[0]['CV_R2']}, MAE={res_df.iloc[0]['CV_MAE_yrs']}y)",
        fontsize=10.5,
        fontweight="bold",
        color="#1B4965",
    )
    axes[0].legend()
    axes[0].grid(True, linestyle="--", alpha=0.35)

    top_fi = fi.head(8)[::-1]
    axes[1].barh(top_fi.index, top_fi.values, color="#2C7A7B")
    axes[1].set_xlabel("Relative Feature Importance")
    axes[1].set_title("Top 8 Predictors of Learning-Adjusted Years", fontsize=10.5, fontweight="bold", color="#1B4965")
    axes[1].grid(axis="x", linestyle="--", alpha=0.35)

    plt.tight_layout()
    plt.savefig("04_Charts/stage4_improved_ml_model.png", dpi=200)
    plt.close(fig)

    print("ML Training & Scoring complete!")
    print(res_df.to_string(index=False))


if __name__ == "__main__":
    train_and_score()
