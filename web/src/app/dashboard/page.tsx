import Link from 'next/link';
import { ArrowRight, Compass, GraduationCap, Calculator, ShieldCheck } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { Button } from '@/components/ui/button';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { DataClassificationBadge } from '@/components/common/DataClassificationBadge';
import {
  loadEducationData,
  getLatestObservation,
  getCountryEntities,
} from '@/lib/data/loader';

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
              <CardTitle>Analytical Data Offline</CardTitle>
              <CardDescription>
                Synchronized educational data is not currently loaded.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-secondary-ink leading-relaxed">
              <p>
                The educational intelligence dataset is offline. Run the verified offline analytical export pipeline (<code className="font-mono text-xs bg-paper px-1.5 py-0.5 rounded border border-whisper-rule">pnpm run data:export:v2</code>) to populate verified historical observations and machine learning estimates.
              </p>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  const { data } = dataStatus;

  // Dynamically derive World aggregate observations for historical metrics (strictly kind === 'observed')
  const worldOosTotal = getLatestObservation(data, 'OWID_WRL', 'oos_total_count', 'observed');
  const worldOosFemaleShare = getLatestObservation(data, 'OWID_WRL', 'oos_female_share_pct', 'observed');

  // Country entities (sovereign nations / territories)
  const countryEntities = getCountryEntities(data);

  // Mean country LAYS across sovereign countries (latest non-null observation per country, kind === 'observed')
  const laysObs = data.observations.filter(
    (o) =>
      o.indicator === 'learning_adjusted_years' &&
      o.value !== null &&
      o.entityCode !== 'OWID_WRL' &&
      o.kind === 'observed'
  );
  const latestLaysByEntity = new Map<string, { value: number; year: number | null }>();
  for (const obs of laysObs) {
    if (obs.value !== null) {
      const existing = latestLaysByEntity.get(obs.entityCode);
      if (!existing || (obs.year ?? 0) >= (existing.year ?? 0)) {
        latestLaysByEntity.set(obs.entityCode, { value: obs.value, year: obs.year });
      }
    }
  }
  const laysEntries = Array.from(latestLaysByEntity.values());
  const meanLays =
    laysEntries.length > 0
      ? laysEntries.reduce((sum, item) => sum + item.value, 0) / laysEntries.length
      : null;
  const formalEntries = countryEntities.map(entity => getLatestObservation(data, entity.code, 'no_formal_edu_pct', 'observed')).filter(obs => obs?.value != null);
  const meanFormal = formalEntries.length ? formalEntries.reduce((sum, obs) => sum + (obs?.value ?? 0), 0) / formalEntries.length : null;
  const sourceTitle = (id: string | undefined) => data.sources.find(source => source.id === id)?.title ?? 'Source unavailable';

  // Derive priority cohorts dynamically
  const comparablePriorities = data.priorities.filter((p) => p.status === 'comparable');
  const provisionalPriorities = data.priorities.filter((p) => p.status === 'provisional');
  const unavailablePriorities = data.priorities.filter((p) => p.status === 'unavailable');

  // Group comparable priorities by tier if defined
  const tierCounts = new Map<string, number>();
  for (const p of comparablePriorities) {
    if (p.tier) {
      tierCounts.set(p.tier, (tierCounts.get(p.tier) ?? 0) + 1);
    }
  }
  const hasNamedTiers = tierCounts.size > 0;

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
              <DataClassificationBadge kind="observed" year={null} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal">
              Global education overview
            </h1>
            <p className="text-sm text-secondary-ink mt-1 max-w-2xl">
              Explore historical education access, learning outcomes and where multiple education needs overlap.
            </p>
          </div>

          <Button asChild className="gap-2 shrink-0">
            <Link href="/planner">
              <Calculator className="w-4 h-4" />
              Plan textbook resources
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
                value={worldOosTotal?.value != null ? Math.round(worldOosTotal.value).toLocaleString() : '—'}
                unit="children"
                year={worldOosTotal?.year ?? null}
                scope="World aggregate"
                sourceTitle={sourceTitle(worldOosTotal?.sourceId)}
                kind="observed"
              />
              <StatCard
                label="Global Female Out-of-School Share"
                value={worldOosFemaleShare?.value != null ? worldOosFemaleShare.value.toFixed(1) : '—'}
                unit="%"
                year={worldOosFemaleShare?.year ?? null}
                scope="World aggregate gender breakdown"
                sourceTitle={sourceTitle(worldOosFemaleShare?.sourceId)}
                kind="observed"
              />
              <StatCard
                label="Average learning-adjusted schooling"
                value={meanLays !== null ? meanLays.toFixed(2) : '—'}
                unit="years"
                year={null}
                scope={`Unweighted mean of latest available values (${laysEntries.length} reporting entities; years may differ)`}
                sourceTitle={sourceTitle(laysObs[0]?.sourceId)}
                kind="observed"
              />
              <StatCard
                label="Average share without formal education"
                value={meanFormal !== null ? meanFormal.toFixed(1) : '—'}
                unit="%"
                year={null}
                scope={`Unweighted mean of latest available values (${formalEntries.length} reporting entities; years may differ)`}
                sourceTitle={sourceTitle(formalEntries[0]?.sourceId)}
                kind="observed"
              />
              <StatCard
                label="Entities Analyzed"
                value={String(data.entities.length)}
                unit="entities"
                year={null}
                scope={`${countryEntities.length} sovereign / territories + aggregates`}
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
                      Where education needs overlap
                    </CardTitle>
                    <CardDescription className="text-xs text-secondary-ink mt-0.5">
                      Countries with all three indicators can be compared; incomplete records are shown separately.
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
                {hasNamedTiers ? (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    {Array.from(tierCounts.entries()).map(([tierName, count]) => {
                      const isCritical = tierName.toLowerCase().includes('critical');
                      const isHigh = tierName.toLowerCase().includes('high');
                      return (
                        <div
                          key={tierName}
                          className={`p-3.5 rounded border ${
                            isCritical
                              ? 'border-[#FCA5A5] bg-[#FEE2E2]'
                              : isHigh
                              ? 'border-[#FCD34D] bg-[#FEF3C7]'
                              : 'border-whisper-rule bg-paper'
                          }`}
                        >
                          <div
                            className={`text-xs font-semibold uppercase tracking-wider ${
                              isCritical
                                ? 'text-status-critical'
                                : isHigh
                                ? 'text-status-caution'
                                : 'text-secondary-ink'
                            }`}
                          >
                            {tierName.replace(' Priority', '')}
                          </div>
                          <div className="text-2xl font-bold text-charcoal mt-1 tabular-nums">
                            {count}
                          </div>
                          <div className="text-[11px] text-secondary-ink mt-0.5">
                            Comparable records
                          </div>
                        </div>
                      );
                    })}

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
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded border border-[#BBDAC7] bg-[#EAF3EE]">
                      <div className="text-xs font-semibold text-status-complete uppercase tracking-wider">
                        Comparable Cohort
                      </div>
                      <div className="text-2xl font-bold text-charcoal mt-1 tabular-nums">
                        {comparablePriorities.length}
                      </div>
                      <div className="text-[11px] text-secondary-ink mt-0.5">
                        Complete dimension coverage
                      </div>
                    </div>

                    <div className="p-3.5 rounded border border-[#FCD34D] bg-[#FEF3C7]">
                      <div className="text-xs font-semibold text-status-caution uppercase tracking-wider">
                        Provisional Records
                      </div>
                      <div className="text-2xl font-bold text-charcoal mt-1 tabular-nums">
                        {provisionalPriorities.length}
                      </div>
                      <div className="text-[11px] text-secondary-ink mt-0.5">
                        Partial dimension coverage
                      </div>
                    </div>

                    <div className="p-3.5 rounded border border-whisper-rule bg-paper">
                      <div className="text-xs font-semibold text-secondary-ink uppercase tracking-wider">
                        Unavailable
                      </div>
                      <div className="text-2xl font-bold text-charcoal mt-1 tabular-nums">
                        {unavailablePriorities.length}
                      </div>
                      <div className="text-[11px] text-secondary-ink mt-0.5">
                        Insufficient indicator data
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-3 rounded bg-paper border border-whisper-rule text-xs text-secondary-ink space-y-1">
                  <p className="font-medium text-charcoal">How to interpret these groups</p>
                  <p>
                    Entities possessing verified coverage across all required baseline dimensions constitute the comparable ranking ({comparablePriorities.length} entities). Entities lacking indicators ({provisionalPriorities.length} provisional, {unavailablePriorities.length} unavailable) are assessed separately and are never ranked directly against the complete cohort.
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
                    Browse longitudinal indicators across all {data.entities.length} tracked entities with explicit historical timestamps and data provenance.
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
                    Machine learning predictions of Learning-Adjusted Years with model benchmarks and strict research boundaries.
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
                    <span>Primary objective</span>
                    <span className="font-mono font-medium text-charcoal">Maximize learner coverage</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#D1E6D9] pb-1.5">
                    <span>Cost calculation</span>
                    <span className="font-mono font-medium text-charcoal">Exact currency amounts</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Budget rule</span>
                    <span className="font-mono font-medium text-charcoal">Total Cost &le; Budget</span>
                  </div>
                </div>

                <Button asChild className="w-full">
                  <Link href="/planner">
                    Compare textbook plans
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Scientific Integrity Guardrails Card */}
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2 text-charcoal">
                  <ShieldCheck className="w-4 h-4 text-forest" />
                  <CardTitle className="text-sm font-semibold">Understanding the evidence</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-secondary-ink leading-relaxed">
                <div>
                  <strong className="text-charcoal block">1. Explicit Observation Kind</strong>
                  Recorded observations are shown separately from model estimates. Missing values are not zero.
                </div>
                <div>
                  <strong className="text-charcoal block">2. Historical Year Retention</strong>
                  Observations preserve their authentic collection years rather than assuming contemporaneousness.
                </div>
                <div>
                  <strong className="text-charcoal block">3. Model Residual Interpretation</strong>
                  LAYS residuals represent unexplained variance, not administrative waste or school inefficiency.
                </div>
                <div>
                  <strong className="text-charcoal block">4. Integer Minor Units</strong>
                  Financial calculations use minor currency units to guarantee exact affordability without floating-point drift.
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
