"""
EduPulse 12 — Script 02: Exploratory Data Analysis, Priority Risk Index & Charts
Team: The-Psych
Hackathon Track: 10Alytics Education Track & SDG 12
"""

import os
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt


def run_analysis():
    os.makedirs("03_Analysis", exist_ok=True)
    os.makedirs("04_Charts", exist_ok=True)

    if not os.path.exists("02_Cleaned_Data/master_education_2015_2020_countries.csv"):
        from importlib import import_module
        prep = import_module("01_data_cleaning_and_prep")
        prep.run_pipeline()

    b_clean = pd.read_csv("02_Cleaned_Data/basic_edu_share_cleaned.csv")
    g_clean = pd.read_csv("02_Cleaned_Data/gender_edu_gap_cleaned.csv")
    l_clean = pd.read_csv("02_Cleaned_Data/learning_adjusted_years_cleaned.csv")
    o_clean = pd.read_csv("02_Cleaned_Data/out_of_school_children_cleaned.csv")

    b_c = b_clean[b_clean["entity_type"] == "Country/Territory"]
    g_c = g_clean[g_clean["entity_type"] == "Country/Territory"]
    l_c = l_clean[l_clean["entity_type"] == "Country/Territory"]
    o_c = o_clean[o_clean["entity_type"] == "Country/Territory"]

    l_lat = (
        l_c[l_c["Year"].between(2015, 2020)]
        .dropna(subset=["learning_adjusted_years"])
        .sort_values("Year")
        .groupby(["Entity", "Code"], as_index=False)
        .tail(1)[["Entity", "Code", "Year", "learning_adjusted_years"]]
        .rename(columns={"Year": "lays_year"})
    )

    b_lat = (
        b_c[b_c["Year"].between(2015, 2020)]
        .dropna(subset=["no_formal_edu_pct"])
        .sort_values("Year")
        .groupby(["Entity", "Code"], as_index=False)
        .tail(1)[["Entity", "Code", "Year", "no_formal_edu_pct", "some_formal_edu_pct"]]
        .rename(columns={"Year": "basic_edu_year"})
    )

    o_lat = (
        o_c[o_c["Year"].between(2015, 2020)]
        .dropna(subset=["oos_total_count"])
        .sort_values("Year")
        .groupby(["Entity", "Code"], as_index=False)
        .tail(1)[["Entity", "Code", "Year", "oos_total_count", "oos_female_share_pct"]]
        .rename(columns={"Year": "oos_year"})
    )

    g_sec_lat = (
        g_c[g_c["Year"].between(2015, 2020)]
        .dropna(subset=["secondary_gender_gap_pp"])
        .sort_values("Year")
        .groupby(["Entity", "Code"], as_index=False)
        .tail(1)[["Entity", "Code", "Year", "secondary_gender_gap_pp"]]
        .rename(columns={"Year": "sec_gap_year"})
    )

    priority = (
        l_lat.merge(b_lat, on=["Entity", "Code"], how="outer")
        .merge(o_lat, on=["Entity", "Code"], how="outer")
        .merge(g_sec_lat, on=["Entity", "Code"], how="outer")
    )

    priority["learning_deficit_norm"] = 1.0 - (
        (priority["learning_adjusted_years"] - priority["learning_adjusted_years"].min())
        / (priority["learning_adjusted_years"].max() - priority["learning_adjusted_years"].min())
    )
    priority["no_formal_edu_norm"] = (
        priority["no_formal_edu_pct"] - priority["no_formal_edu_pct"].min()
    ) / (priority["no_formal_edu_pct"].max() - priority["no_formal_edu_pct"].min())

    log_oos = np.log10(priority["oos_total_count"].clip(lower=1))
    priority["oos_burden_norm"] = (log_oos - log_oos.min()) / (log_oos.max() - log_oos.min())

    priority["indicators_available"] = priority[
        ["learning_deficit_norm", "no_formal_edu_norm", "oos_burden_norm"]
    ].notnull().sum(axis=1)

    priority["priority_score_0_100"] = (
        priority[["learning_deficit_norm", "no_formal_edu_norm", "oos_burden_norm"]].mean(axis=1) * 100.0
    ).round(1)

    priority["priority_tier"] = pd.cut(
        priority["priority_score_0_100"],
        bins=[-0.1, 40.0, 65.0, 100.0],
        labels=["Moderate / Low Priority", "High Priority", "Critical Priority"],
    )

    priority = priority.sort_values("priority_score_0_100", ascending=False).reset_index(drop=True)
    priority.to_csv("03_Analysis/country_priority_ranking.csv", index=False)

    fig, axes = plt.subplots(2, 2, figsize=(14, 10))
    fig.patch.set_facecolor("white")

    o_18 = o_c[o_c["Year"] == 2018].dropna(subset=["oos_total_count"]).sort_values("oos_total_count", ascending=False).head(10)
    axes[0, 0].barh(o_18["Entity"][::-1], o_18["oos_total_count"][::-1] / 1e6, color="#1B4965")
    axes[0, 0].set_title("Top 10 Out-of-School Countries (2018)", fontsize=11, fontweight="bold", color="#1B4965")
    axes[0, 0].set_xlabel("Out-of-School Children & Youth (Millions)")
    axes[0, 0].grid(axis="x", linestyle="--", alpha=0.4)

    l_20 = l_c[l_c["Year"] == 2020]["learning_adjusted_years"].dropna()
    axes[0, 1].hist(l_20, bins=18, color="#2C7A7B", edgecolor="white")
    axes[0, 1].axvline(l_20.mean(), color="#C05621", linestyle="--", linewidth=2, label=f"Mean: {l_20.mean():.2f} yrs")
    axes[0, 1].set_title("Learning-Adjusted Years of School (2020)", fontsize=11, fontweight="bold", color="#1B4965")
    axes[0, 1].set_xlabel("Learning-Adjusted Years")
    axes[0, 1].set_ylabel("Number of Countries")
    axes[0, 1].legend()
    axes[0, 1].grid(axis="y", linestyle="--", alpha=0.4)

    g_rec = g_c[g_c["Year"].between(2015, 2020)]
    axes[1, 0].boxplot(
        [
            g_rec["primary_gender_gap_pp"].dropna(),
            g_rec["secondary_gender_gap_pp"].dropna(),
            g_rec["tertiary_gender_gap_pp"].dropna(),
        ],
        labels=["Primary", "Secondary", "Tertiary"],
        patch_artist=True,
    )
    axes[1, 0].axhline(0, color="#475569", linestyle="--", linewidth=1)
    axes[1, 0].set_title("Gender Gap Spread (Female - Male pp, 2015-2020)", fontsize=11, fontweight="bold", color="#1B4965")
    axes[1, 0].set_ylabel("Percentage Points")
    axes[1, 0].grid(axis="y", linestyle="--", alpha=0.4)

    top10 = priority.dropna(subset=["priority_score_0_100"]).head(10)
    axes[1, 1].barh(top10["Entity"][::-1], top10["priority_score_0_100"][::-1], color="#2C7A7B")
    axes[1, 1].set_title("Top 10 Priority Countries (Composite Index)", fontsize=11, fontweight="bold", color="#1B4965")
    axes[1, 1].set_xlabel("Priority Score (0-100)")
    axes[1, 1].set_xlim(0, 100)
    axes[1, 1].grid(axis="x", linestyle="--", alpha=0.4)

    plt.suptitle("EduPulse 12 — Exploratory Data Analysis & Priority Index", fontsize=14, fontweight="bold")
    plt.tight_layout(rect=[0, 0, 1, 0.95])
    plt.savefig("04_Charts/edupulse12_eda_dashboard.png", dpi=200)
    plt.close(fig)

    print("EDA & Priority Ranking complete!")
    print(top10[["Entity", "learning_adjusted_years", "no_formal_edu_pct", "oos_total_count", "priority_score_0_100", "priority_tier"]].to_string(index=False))


if __name__ == "__main__":
    run_analysis()
