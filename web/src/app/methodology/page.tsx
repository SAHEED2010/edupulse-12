import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { ShieldCheck, BookOpen, Calculator } from 'lucide-react';

export default function MethodologyPage() {
  return (
    <AppShell>
      <div className="space-y-8 max-w-4xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono uppercase tracking-wider text-secondary-ink">
              Scientific Standards
            </span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-paper border border-whisper-rule text-secondary-ink">
              Methodology v1.0.0
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal">
            Research Methodology & Platform Standards
          </h1>
          <p className="text-sm text-secondary-ink mt-1">
            Data sources, indicator definitions, mathematical formulations, and scientific guardrails governing EduPulse 12.
          </p>
        </div>

        <div className="space-y-6">
          {/* Section 1: Data Provenance */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-forest" />
                <CardTitle className="text-base">1. Data Sources & Provenance</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Harmonized offline datasets prepared by our offline Python pipeline:
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-secondary-ink leading-relaxed">
              <p>
                EduPulse 12 relies exclusively on reproducible offline analytical processing of verified international educational datasets spanning 2015–2020 across 205 entities (204 sovereign nations/territories and 1 world aggregate):
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded bg-paper border border-whisper-rule space-y-1">
                  <strong className="text-charcoal block">Basic Education Share</strong>
                  <span>Share of population with no formal education vs. some formal schooling (OWID / UNESCO UIS).</span>
                </div>
                <div className="p-3 rounded bg-paper border border-whisper-rule space-y-1">
                  <strong className="text-charcoal block">Learning-Adjusted Years (LAYS)</strong>
                  <span>Harmonized schooling quantity and cognitive learning quality (World Bank Human Capital Index).</span>
                </div>
                <div className="p-3 rounded bg-paper border border-whisper-rule space-y-1">
                  <strong className="text-charcoal block">Out-of-School Children</strong>
                  <span>Gender-disaggregated counts and female share of primary/lower-secondary out-of-school children (UNESCO UIS).</span>
                </div>
                <div className="p-3 rounded bg-paper border border-whisper-rule space-y-1">
                  <strong className="text-charcoal block">Gender Education Gap</strong>
                  <span>Net and gross enrollment ratios across primary, secondary, and tertiary tiers (World Bank EdStats).</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Sustainable Resource Planner Formulations */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-forest" />
                <CardTitle className="text-base">2. Sustainable Resource Allocation Formulation (SDG 12)</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Mathematical modeling of textbook demand, circular channels, and financial constraints:
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-secondary-ink leading-relaxed">
              <div>
                <h3 className="font-semibold text-charcoal text-xs uppercase tracking-wider mb-1.5">
                  The 70 / 20 / 10 Allocation Strategy
                </h3>
                <p className="text-xs">
                  Aligned with Sustainable Development Goal 12 (Responsible Consumption and Production), our optimization engine replaces single-use textbook procurement with a three-tier circular strategy:
                </p>
                <div className="mt-2 p-3 rounded bg-paper border border-whisper-rule font-mono text-xs text-charcoal space-y-1">
                  <div>Q_reuse = min(round(0.70 &times; Demand), Usable_Existing_Stock)</div>
                  <div>Q_redistribute = min(round(0.20 &times; Demand), Surplus_Regional_Stock)</div>
                  <div>Q_procure = round(0.10 &times; Demand) + Deficit</div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-charcoal text-xs uppercase tracking-wider mb-1.5">
                  Integer Minor Currency Units Precision
                </h3>
                <p className="text-xs">
                  All budgetary inputs and unit costs are converted to integer minor units (e.g. kobo or cents, budget_minor = round(budget &times; 100)) prior to computation. This eliminates floating-point arithmetic errors and guarantees exact affordability boundary checks:
                </p>
                <div className="mt-2 p-3 rounded bg-paper border border-whisper-rule font-mono text-xs text-charcoal space-y-1">
                  <div>Total_Cost_minor = (Q_reuse &times; C_reuse_minor) + (Q_redist &times; C_redist_minor) + (Q_procure &times; C_procure_minor)</div>
                  <div>Remaining_Budget_minor = max(0, Budget_minor - Total_Cost_minor)</div>
                  <div>Deficit_minor = max(0, Total_Cost_minor - Budget_minor)</div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-charcoal text-xs uppercase tracking-wider mb-1.5">
                  Mathematical Invariant Assertions
                </h3>
                <p className="text-xs">
                  Every scenario calculation strictly asserts two fundamental invariants:
                </p>
                <ul className="list-disc pl-5 text-xs space-y-1 mt-1">
                  <li><strong className="text-charcoal">Supply Invariant:</strong> Q_reuse + Q_redistribute + Q_procure + Unmet_Demand = Learner_Demand</li>
                  <li><strong className="text-charcoal">Financial Invariant:</strong> When fully funded, Total_Cost &le; Budget with Remaining_Budget &ge; 0.</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Non-Negotiable Guardrails */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-forest" />
                <CardTitle className="text-base">3. Analytical Non-Negotiables & Research Guardrails</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Core scientific integrity principles implemented throughout the platform:
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-secondary-ink leading-relaxed">
              <div className="text-xs space-y-1">
                <strong className="text-charcoal block">1. Missing Data Integrity</strong>
                <p>
                  Absent records are strictly displayed as unavailable (&lsquo;—&rsquo;) with accessible semantic attributes. Missing data is never coerced to zero, avoiding artificial distortion of education access statistics.
                </p>
              </div>

              <div className="text-xs space-y-1">
                <strong className="text-charcoal block">2. Historical Year Retention</strong>
                <p>
                  Observations maintain their authentic collection year (2015–2020). Indicators from differing years are never presented as contemporaneous without explicit disclosure.
                </p>
              </div>

              <div className="text-xs space-y-1">
                <strong className="text-charcoal block">3. Cohort Separation</strong>
                <p>
                  Entities with verified coverage across all three baseline indicators (106 entities) are separated from provisional records (95 entities). Provisional records are never assigned comparative ranks against complete records.
                </p>
              </div>

              <div className="text-xs space-y-1">
                <strong className="text-charcoal block">4. Machine Learning Interpretation</strong>
                <p>
                  Model \(R^2\) (0.744) is reported as cross-validated explained variance, not predictive classification accuracy. Regression residuals reflect unexplained variance or unmeasured context and must never be interpreted as governance inefficiency or administrative waste.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
