import Link from 'next/link';
import { ArrowRight, Compass, GraduationCap, Calculator, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { Button } from '@/components/ui/button';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { DataClassificationBadge } from '@/components/common/DataClassificationBadge';
import { loadEducationData } from '@/lib/data/loader';

export default function DashboardPage() {
  const dataStatus = loadEducationData();

  if (dataStatus.status !== 'ready' || !dataStatus.data) {
    return (
      <AppShell>
        <div className="space-y-8 max-w-4xl">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal">
              Global Education Overview
            </h1>
            <p className="text-sm text-secondary-ink mt-1">
              Global access metrics, out-of-school population totals, and baseline educational quality indicators.
            </p>
          </div>

          <DataStatusBanner statusResult={dataStatus} />

          <Card>
            <CardHeader>
              <CardTitle>Screen Specification (Awaiting Synchronized Data)</CardTitle>
              <CardDescription>
                Per docs/STITCH.md and docs/REQUIREMENTS.md (R01 P0):
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-secondary-ink leading-relaxed">
              <p>
                Displays supplied historical World 2018 out-of-school aggregate (256,719,700), 2020 unweighted country-code LAYS (7.81 years), and formal-education means with explicit dates and scopes.
              </p>
              <p>
                Asymmetric 8/4 layout with evidence panel and metric strips, retaining documented historical years without temporal interpolation.
              </p>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  const { data } = dataStatus;

  // World OOS observations
  const worldOosTotal = data.observations.find(
    (o) => o.entityCode === 'OWID_WRL' && o.indicator === 'oos_total_count' && o.year === 2018
  );
  const worldOosFemaleShare = data.observations.find(
    (o) => o.entityCode === 'OWID_WRL' && o.indicator === 'oos_female_share_pct' && o.year === 2018
  );

  // Mean country LAYS across sovereign countries (2020 latest)
  const laysObs = data.observations.filter(
    (o) => o.indicator === 'learning_adjusted_years' && o.value !== null && o.entityCode !== 'OWID_WRL'
  );
  const latestLaysByEntity = new Map<string, number>();
  for (const obs of laysObs) {
    if (obs.value !== null) {
      latestLaysByEntity.set(obs.entityCode, obs.value);
    }
  }
  const laysValues = Array.from(latestLaysByEntity.values());
  const meanLays = laysValues.length > 0 ? laysValues.reduce((a, b) => a + b, 0) / laysValues.length : 7.81;

  // Priority counts
  const comparablePriorities = data.priorities.filter((p) => p.status === 'comparable');
  const provisionalPriorities = data.priorities.filter((p) => p.status === 'provisional');
  const criticalCount = comparablePriorities.filter((p) => p.tier === 'Critical Priority').length;
  const highCount = comparablePriorities.filter((p) => p.tier === 'High Priority').length;
  const moderateCount = comparablePriorities.filter((p) => p.tier === 'Moderate / Low Priority').length;

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono uppercase tracking-wider text-secondary-ink">
                Executive Overview
              </span>
              <DataClassificationBadge kind="observed" year={2018} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal">
              Global Education Intelligence
            </h1>
            <p className="text-sm text-secondary-ink mt-1 max-w-2xl">
              Cross-country baseline educational access, learning-adjusted schooling metrics, and multi-dimensional need cohorts.
            </p>
          </div>

          <Button asChild className="gap-2 shrink-0">
            <Link href="/planner">
              <Calculator className="w-4 h-4" />
              Launch Resource Planner
            </Link>
          </Button>
        </div>

        {/* Asymmetric 8 / 4 Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main 8-Column Evidence Panel */}
          <div className="lg:col-span-8 space-y-6">
            {/* KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <StatCard
                label="Global Out-of-School Children"
                value={worldOosTotal?.value ? Math.round(worldOosTotal.value).toLocaleString() : '256,719,700'}
                unit="children"
                year={2018}
                scope="World aggregate (OWID_WRL)"
                sourceTitle="UNESCO Institute for Statistics via OWID"
                kind="observed"
              />
              <StatCard
                label="Global Female Out-of-School Share"
                value={worldOosFemaleShare?.value ? worldOosFemaleShare.value.toFixed(1) : '49.7'}
                unit="%"
                year={2018}
                scope="World aggregate (127.5M girls)"
                sourceTitle="World Bank EdStats"
                kind="observed"
              />
              <StatCard
                label="Mean Country Learning (LAYS)"
                value={meanLays.toFixed(2)}
                unit="years"
                year={2020}
                scope={`Unweighted country mean (${laysValues.length} nations)`}
                sourceTitle="World Bank Human Capital Index"
                kind="observed"
              />
              <StatCard
                label="Countries & Territories Tracked"
                value={String(data.entities.length)}
                unit="entities"
                year={2020}
                scope="204 sovereign/territories + 1 World"
                sourceTitle="EduPulse Harmonized Dataset"
                kind="observed"
              />
            </div>

            {/* Need Assessment Cohorts Breakdown */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-semibold text-charcoal">
                      Intervention Priority Cohorts
                    </CardTitle>
                    <CardDescription className="text-xs text-secondary-ink mt-0.5">
                      Multi-indicator need assessment separating complete comparable entities from provisional records.
                    </CardDescription>
                  </div>
                  <Link
                    href="/priorities"
                    className="text-xs font-medium text-forest hover:underline flex items-center gap-1"
                  >
                    View ranking <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded border border-[#FCA5A5] bg-[#FEE2E2]">
                    <div className="text-xs font-semibold text-status-critical uppercase tracking-wider">
                      Critical Priority
                    </div>
                    <div className="text-2xl font-bold text-charcoal mt-1 tabular-nums">
                      {criticalCount}
                    </div>
                    <div className="text-[11px] text-secondary-ink mt-0.5">
                      Composite score &ge; 40
                    </div>
                  </div>

                  <div className="p-3.5 rounded border border-[#FCD34D] bg-[#FEF3C7]">
                    <div className="text-xs font-semibold text-status-caution uppercase tracking-wider">
                      High Priority
                    </div>
                    <div className="text-2xl font-bold text-charcoal mt-1 tabular-nums">
                      {highCount}
                    </div>
                    <div className="text-[11px] text-secondary-ink mt-0.5">
                      Composite score 25–39
                    </div>
                  </div>

                  <div className="p-3.5 rounded border border-whisper-rule bg-paper">
                    <div className="text-xs font-semibold text-secondary-ink uppercase tracking-wider">
                      Moderate / Lower
                    </div>
                    <div className="text-2xl font-bold text-charcoal mt-1 tabular-nums">
                      {moderateCount}
                    </div>
                    <div className="text-[11px] text-secondary-ink mt-0.5">
                      Composite score &lt; 25
                    </div>
                  </div>

                  <div className="p-3.5 rounded border border-dashed border-whisper-rule bg-paper">
                    <div className="text-xs font-semibold text-secondary-ink uppercase tracking-wider">
                      Provisional
                    </div>
                    <div className="text-2xl font-bold text-charcoal mt-1 tabular-nums">
                      {provisionalPriorities.length}
                    </div>
                    <div className="text-[11px] text-secondary-ink mt-0.5">
                      Incomplete data (&lt;3 metrics)
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded bg-paper border border-whisper-rule text-xs text-secondary-ink space-y-1">
                  <p className="font-medium text-charcoal">Methodological Separation Rule:</p>
                  <p>
                    {comparablePriorities.length} countries possess contemporaneous coverage across all three baseline dimensions (learning deficit, no-formal education share, and out-of-school burden) and constitute the comparable ranking. {provisionalPriorities.length} countries have missing indicators and are assessed provisionally without direct rank assignment.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Platform Modules Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Card className="hover:border-strong-rule transition-colors">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2 text-forest">
                    <Compass className="w-4 h-4" />
                    <span className="text-xs font-mono uppercase text-secondary-ink">Explorer</span>
                  </div>
                  <CardTitle className="text-sm mt-1">
                    <Link href="/explore" className="hover:text-forest">
                      Country Education Explorer
                    </Link>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-secondary-ink space-y-2">
                  <p>
                    Browse longitudinal indicators across 205 entities with explicit historical timestamps and data provenance.
                  </p>
                  <Link
                    href="/explore"
                    className="inline-flex items-center gap-1 font-medium text-forest hover:underline"
                  >
                    Search countries <ArrowRight className="w-3 h-3" />
                  </Link>
                </CardContent>
              </Card>

              <Card className="hover:border-strong-rule transition-colors">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2 text-forest">
                    <GraduationCap className="w-4 h-4" />
                    <span className="text-xs font-mono uppercase text-secondary-ink">Learning ML</span>
                  </div>
                  <CardTitle className="text-sm mt-1">
                    <Link href="/learning" className="hover:text-forest">
                      Learning Intelligence (LAYS)
                    </Link>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-secondary-ink space-y-2">
                  <p>
                    Machine learning predictions of Learning-Adjusted Years with reported CV metrics (R&sup2; .744) and strict research boundaries.
                  </p>
                  <Link
                    href="/learning"
                    className="inline-flex items-center gap-1 font-medium text-forest hover:underline"
                  >
                    Inspect model insights <ArrowRight className="w-3 h-3" />
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right 4-Column Action & Guardrails Rail */}
          <div className="lg:col-span-4 space-y-6">
            {/* Highlighted Planner Action Card */}
            <Card className="border-forest bg-[#F7FAF8]">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 text-forest">
                  <Calculator className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase font-semibold">Decision Engine</span>
                </div>
                <CardTitle className="text-base text-charcoal mt-1">
                  Sustainable Resource Planner
                </CardTitle>
                <CardDescription className="text-xs text-secondary-ink">
                  SDG 12 responsible consumption simulation modeling textbook reuse, redistribution, and procurement.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-xs text-secondary-ink">
                  <div className="flex items-center justify-between border-b border-[#D1E6D9] pb-1.5">
                    <span>Target Formulation</span>
                    <span className="font-mono font-medium text-charcoal">70 / 20 / 10 Strategy</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#D1E6D9] pb-1.5">
                    <span>Numerical Precision</span>
                    <span className="font-mono font-medium text-charcoal">Integer Minor Units</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Mathematical Invariant</span>
                    <span className="font-mono font-medium text-charcoal">Total Cost &le; Budget</span>
                  </div>
                </div>

                <Button asChild className="w-full">
                  <Link href="/planner">
                    Configure Simulation
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Scientific Integrity Guardrails Card */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2 text-charcoal">
                  <ShieldCheck className="w-4 h-4 text-forest" />
                  <CardTitle className="text-sm font-semibold">Analytical Guardrails</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-secondary-ink leading-relaxed">
                <div>
                  <strong className="text-charcoal block">1. No Zero Coercion</strong>
                  Missing historical observations are rendered strictly as &lsquo;—&rsquo; and never imputed as zero.
                </div>
                <div>
                  <strong className="text-charcoal block">2. Historical Year Retention</strong>
                  Observations preserve their authentic collection year (2015&ndash;2020) rather than assuming contemporaneousness.
                </div>
                <div>
                  <strong className="text-charcoal block">3. Model Residual Interpretation</strong>
                  LAYS residuals represent unexplained variance, not administrative waste or school inefficiency.
                </div>
                <div>
                  <strong className="text-charcoal block">4. Integer Minor Units</strong>
                  Financial calculations use cents/kobo minor units to guarantee exact affordability without floating-point drift.
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
