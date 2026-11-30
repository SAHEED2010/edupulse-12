import Link from 'next/link';
import { ArrowLeft, Calculator, AlertCircle, Info } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { StatCard } from '@/components/ui/stat-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { DataClassificationBadge } from '@/components/common/DataClassificationBadge';
import {
  loadEducationData,
  getEntityByCode,
  getObservationsForEntity,
  getLatestObservation,
  formatIndicatorValue,
} from '@/lib/data/loader';

const indicatorNames: Record<string, string> = {
  learning_adjusted_years: 'Learning-adjusted years of schooling',
  no_formal_edu_pct: 'Population with no formal education',
  some_formal_edu_pct: 'Population with some formal education',
  oos_total_count: 'Out-of-school children',
  oos_male_count: 'Out-of-school boys',
  oos_female_count: 'Out-of-school girls',
  oos_female_share_pct: 'Girls as a share of out-of-school children',
  primary_ner_female: 'Primary net enrolment (female)',
  primary_ner_male: 'Primary net enrolment (male)',
  primary_gender_gap_pp: 'Primary enrolment gender gap',
  secondary_ner_female: 'Secondary net enrolment (female)',
  secondary_ner_male: 'Secondary net enrolment (male)',
  secondary_gender_gap_pp: 'Secondary enrolment gender gap',
  tertiary_ger_female: 'Tertiary gross enrolment (female)',
  tertiary_ger_male: 'Tertiary gross enrolment (male)',
  tertiary_gender_gap_pp: 'Tertiary enrolment gender gap',
};
const indicatorLabel = (key: string) => indicatorNames[key] ?? key.replace(/_/g, ' ');

interface CountryProfilePageProps {
  params: Promise<{ code: string }>;
}

export default async function CountryProfilePage({ params }: CountryProfilePageProps) {
  const { code } = await params;
  const upperCode = code.toUpperCase();
  const dataStatus = loadEducationData();

  if (dataStatus.status !== 'ready' || !dataStatus.data) {
    return (
      <AppShell>
        <div className="space-y-8 max-w-4xl">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-forest hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Back to Country Explorer
          </Link>
          <div>
            <div className="text-xs font-mono uppercase text-secondary-ink mb-1">
              Country Profile &bull; {upperCode}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal">
              Education Profile: {upperCode}
            </h1>
          </div>
          <DataStatusBanner statusResult={dataStatus} />
        </div>
      </AppShell>
    );
  }

  const { data } = dataStatus;
  const entity = getEntityByCode(data, upperCode);

  if (!entity) {
    return (
      <AppShell>
        <div className="space-y-6 max-w-2xl py-12">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-forest hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Back to Country Explorer
          </Link>
          <div className="p-8 rounded border border-whisper-rule bg-surface text-center space-y-3">
            <h1 className="text-xl font-bold text-charcoal">Entity Not Found</h1>
            <p className="text-sm text-secondary-ink">
              The entity code &lsquo;{upperCode}&rsquo; does not exist in the {data.entities.length} harmonized entities in our analytical baseline.
            </p>
            <Button asChild size="sm">
              <Link href="/explore">Browse Available Countries</Link>
            </Button>
          </div>
        </div>
      </AppShell>
    );
  }

  // Observations for this country strictly filtered by observed data
  const entityObservations = getObservationsForEntity(data, upperCode, 'observed');
  const latestOosTotal = getLatestObservation(data, upperCode, 'oos_total_count', 'observed');
  const latestOosFemaleShare = getLatestObservation(data, upperCode, 'oos_female_share_pct', 'observed');
  const latestNoFormal = getLatestObservation(data, upperCode, 'no_formal_edu_pct', 'observed');
  const latestSomeFormal = getLatestObservation(data, upperCode, 'some_formal_edu_pct', 'observed');
  const latestLays = getLatestObservation(data, upperCode, 'learning_adjusted_years', 'observed');
  const latestTertiaryGap = getLatestObservation(data, upperCode, 'tertiary_gender_gap_pp', 'observed');

  // Priority assessment
  const priority = data.priorities.find((p) => p.entityCode.toUpperCase() === upperCode);
  const comparableCohortCount = data.priorities.filter((p) => p.status === 'comparable').length;

  // Model prediction
  const prediction = data.predictions.find((p) => p.entityCode.toUpperCase() === upperCode);

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-forest hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Back to Country Explorer
          </Link>
          <Button asChild size="sm" className="gap-2">
            <Link href={`/planner?country=${upperCode}`}>
              <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
              Plan textbook resources
            </Link>
          </Button>
        </div>

        {/* Profile Header */}
        <div className="border-b border-whisper-rule pb-6">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-paper border border-whisper-rule text-secondary-ink uppercase">
              {entity.code}
            </span>
            <span className="text-xs text-secondary-ink capitalize">
              {entity.entityType.replace(/_/g, ' ')}
            </span>
            {priority && (
              <Badge
                variant={
                  priority.status === 'comparable'
                    ? priority.tier === 'Critical Priority'
                      ? 'critical'
                      : priority.tier === 'High Priority'
                      ? 'caution'
                      : 'default'
                    : 'unavailable'
                }
              >
                {priority.status === 'comparable'
                  ? (priority.tier ?? 'Comparable')
                  : priority.status === 'provisional'
                  ? `Provisional (${priority.available}/3)`
                  : 'Unavailable (0/3)'}
              </Badge>
            )}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-charcoal">
            {entity.name}
          </h1>
          <p className="text-sm text-secondary-ink mt-1 max-w-3xl">
            Historical education access and learning indicators from 2015–2020. Each indicator has its own observation year. National figures do not determine local textbook requirements.
          </p>
        </div>

        {/* Priority Need Assessment Box */}
        {priority && (
          <Card className={priority.status === 'comparable' && priority.tier === 'Critical Priority' ? 'border-[#FCA5A5] bg-[#FFF5F5]' : ''}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-forest" aria-hidden="true" />
                  <CardTitle className="text-base">
                    Education needs assessment
                  </CardTitle>
                </div>
                <Badge
                  variant={
                    priority.status === 'comparable'
                      ? priority.tier === 'Critical Priority'
                        ? 'critical'
                        : priority.tier === 'High Priority'
                        ? 'caution'
                        : 'default'
                      : 'unavailable'
                  }
                >
                  {priority.status === 'comparable'
                    ? (priority.tier ?? 'Comparable')
                    : priority.status === 'provisional'
                    ? 'Provisional'
                    : 'Unavailable'}{' '}
                  &bull; Score:{' '}
                  {priority.score !== null ? `${priority.score.toFixed(1)}/100` : '—'}
                </Badge>
              </div>
              <CardDescription className="text-xs">
                {priority.status === 'comparable'
                  ? `Ranked within the ${comparableCohortCount}-country complete baseline cohort.`
                  : priority.status === 'provisional'
                  ? `Provisional assessment based on ${priority.available} of 3 required dimensions (not ranked against complete cohort).`
                  : 'Multi-criteria assessment unavailable due to missing baseline indicators.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div className="p-3 rounded bg-surface border border-whisper-rule">
                  <span className="text-[11px] uppercase tracking-wider text-secondary-ink font-semibold">
                    Learning Deficit
                  </span>
                  <div className="text-lg font-bold text-charcoal mt-1 font-mono">
                    {priority.components.learning_deficit_norm !== null
                      ? (priority.components.learning_deficit_norm * 100).toFixed(1) + '/100'
                      : '—'}
                  </div>
                  <span className="text-[10px] text-secondary-ink">Complete-cohort normalized deficit</span>
                </div>

                <div className="p-3 rounded bg-surface border border-whisper-rule">
                  <span className="text-[11px] uppercase tracking-wider text-secondary-ink font-semibold">
                    No Formal Education
                  </span>
                  <div className="text-lg font-bold text-charcoal mt-1 font-mono">
                    {priority.components.no_formal_edu_norm !== null
                      ? (priority.components.no_formal_edu_norm * 100).toFixed(1) + '/100'
                      : '—'}
                  </div>
                  <span className="text-[10px] text-secondary-ink">Normalized access index, not population percentage</span>
                </div>

                <div className="p-3 rounded bg-surface border border-whisper-rule">
                  <span className="text-[11px] uppercase tracking-wider text-secondary-ink font-semibold">
                    Out-of-School Burden
                  </span>
                  <div className="text-lg font-bold text-charcoal mt-1 font-mono">
                    {priority.components.oos_burden_norm !== null
                      ? (priority.components.oos_burden_norm * 100).toFixed(1) + '/100'
                      : '—'}
                  </div>
                  <span className="text-[10px] text-secondary-ink">Normalized log count; population size matters</span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Latest Key Metrics Grid */}
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-charcoal">
            Latest Observed Key Indicators
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Out-of-School Children"
              value={latestOosTotal?.value != null ? Math.round(latestOosTotal.value).toLocaleString() : '—'}
              unit="children"
              year={latestOosTotal?.year ?? null}
              scope={latestOosFemaleShare?.value != null ? `${latestOosFemaleShare.value.toFixed(1)}% female (${latestOosFemaleShare.year ?? 'year unknown'})` : undefined}
              sourceTitle={data.sources.find(s => s.id === latestOosTotal?.sourceId)?.title ?? "Source unavailable"}
              kind="observed"
            />
            <StatCard
              label="No Formal Education"
              value={latestNoFormal?.value != null ? latestNoFormal.value.toFixed(1) : '—'}
              unit="%"
              year={latestNoFormal?.year ?? null}
              scope={latestSomeFormal?.value != null ? `${latestSomeFormal.value.toFixed(1)}% some formal (${latestSomeFormal.year ?? 'year unknown'})` : undefined}
              sourceTitle={data.sources.find(s => s.id === latestNoFormal?.sourceId)?.title ?? "Source unavailable"}
              kind="observed"
            />
            <StatCard
              label="Learning-Adjusted Years (LAYS)"
              value={latestLays?.value != null ? latestLays.value.toFixed(2) : '—'}
              unit="years"
              year={latestLays?.year ?? null}
              scope="World Bank HCI measure"
              sourceTitle={data.sources.find(s => s.id === latestLays?.sourceId)?.title ?? "Source unavailable"}
              kind="observed"
            />
            <StatCard
              label="Tertiary Gender Gap"
              value={latestTertiaryGap?.value != null ? (latestTertiaryGap.value > 0 ? `+${latestTertiaryGap.value.toFixed(1)}` : latestTertiaryGap.value.toFixed(1)) : '—'}
              unit="pp"
              year={latestTertiaryGap?.year ?? null}
              scope="Female GER minus Male GER"
              sourceTitle={data.sources.find(s => s.id === latestTertiaryGap?.sourceId)?.title ?? "Source unavailable"}
              kind="observed"
            />
          </div>
        </div>

        {/* Machine Learning Prediction Section (if available) */}
        {prediction && (
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-base">
                    Estimated learning outcomes
                  </CardTitle>
                  <DataClassificationBadge kind="predicted" />
                </div>
                <Badge variant={prediction.evaluation !== 'unlabelled_inference' ? 'complete' : 'unavailable'}>
                  {prediction.evaluation === 'out_of_fold'
                    ? 'Out-of-Fold Evaluation'
                    : prediction.evaluation === 'in_sample'
                    ? 'In-Sample Baseline Fit'
                    : 'Unlabelled Inference'}
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Learning-adjusted years combine schooling duration and learning outcomes. Estimates are not forecasts.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3 rounded bg-paper border border-whisper-rule">
                  <div className="text-xs text-secondary-ink font-medium">Observed LAYS</div>
                  <div className="text-xl font-bold font-mono text-charcoal mt-1">
                    {prediction.observedYears !== null ? `${prediction.observedYears.toFixed(2)} yrs` : '—'}
                  </div>
                  <div className="text-[11px] text-secondary-ink mt-0.5">
                    {prediction.observedYear ? `Reported in ${prediction.observedYear}` : 'Not in labelled training set'}
                  </div>
                </div>

                <div className="p-3 rounded bg-paper border border-whisper-rule">
                  <div className="text-xs text-secondary-ink font-medium">Model Estimated LAYS</div>
                  <div className="text-xl font-bold font-mono text-charcoal mt-1">
                    {prediction.estimatedYears !== null ? `${prediction.estimatedYears.toFixed(2)} yrs` : '—'}
                  </div>
                  <div className="text-[11px] text-secondary-ink mt-0.5">
                    Feature-driven regression estimate
                  </div>
                </div>

                <div className="p-3 rounded bg-paper border border-whisper-rule">
                  <div className="text-xs text-secondary-ink font-medium">Model Residual</div>
                  <div className="text-xl font-bold font-mono text-charcoal mt-1">
                    {prediction.evaluation === 'out_of_fold' && prediction.residualYears !== null
                      ? `${prediction.residualYears > 0 ? '+' : ''}${prediction.residualYears.toFixed(2)} yrs`
                      : '—'}
                  </div>
                  <div className="text-[11px] text-secondary-ink mt-0.5">
                    Observed minus estimated
                  </div>
                </div>
              </div>

              <div className="p-3 rounded bg-surface border border-whisper-rule text-xs text-secondary-ink flex items-start gap-2">
                <Info className="w-4 h-4 text-forest shrink-0 mt-0.5" aria-hidden="true" />
                <p>
                  <strong className="text-charcoal font-medium">Research Interpretation Guardrail: </strong>
                  The model does not establish the causes of these differences. Under no circumstances should residuals be interpreted as evidence of school inefficiency or administrative waste.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Historical Observations Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-charcoal">
                Historical Indicator Observations (2015–2020)
              </h2>
              <p className="text-xs text-secondary-ink">
                Raw recorded values with authentic historical observation years and source citations.
              </p>
            </div>
            <span className="text-xs font-mono text-secondary-ink">
              {entityObservations.length} records
            </span>
          </div>

          {entityObservations.length === 0 ? (
            <div className="p-8 rounded border border-whisper-rule bg-surface text-center text-sm text-secondary-ink">
              No historical observations found for this entity.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Indicator</TableHead>
                  <TableHead className="w-[80px]">Year</TableHead>
                  <TableHead className="text-right">Observed Value</TableHead>
                  <TableHead className="w-[100px]">Unit</TableHead>
                  <TableHead className="w-[140px]">Source</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entityObservations
                  .slice()
                  .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.indicator.localeCompare(b.indicator))
                  .map((obs, idx) => {
                    const formatted = formatIndicatorValue(obs.value, obs.unit);
                    return (
                      <TableRow key={`${obs.indicator}-${obs.year}-${idx}`}>
                        <TableCell className="font-medium text-charcoal">
                          {indicatorLabel(obs.indicator)}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-secondary-ink">
                          {obs.year ?? '—'}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums font-semibold text-charcoal">
                          {formatted.display}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-secondary-ink">
                          {obs.unit}
                        </TableCell>
                        <TableCell className="text-xs text-secondary-ink">
                          {data.sources.find((source) => source.id === obs.sourceId)?.title ?? obs.sourceId}
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </AppShell>
  );
}
