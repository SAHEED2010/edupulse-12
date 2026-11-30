import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { DataClassificationBadge } from '@/components/common/DataClassificationBadge';
import { loadEducationData, getLatestObservation } from '@/lib/data/loader';
import { CountryExplorerClient, type EntitySummary } from '@/features/explorer/CountryExplorerClient';

export default function ExplorePage() {
  const dataStatus = loadEducationData();

  if (dataStatus.status !== 'ready' || !dataStatus.data) {
    return (
      <AppShell>
        <div className="space-y-8 max-w-4xl">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal">
              Country Education Explorer
            </h1>
            <p className="text-sm text-secondary-ink mt-1">
              Searchable indicator database with provenance, observation years, and missing-data indicators.
            </p>
          </div>

          <DataStatusBanner statusResult={dataStatus} />

          <Card>
            <CardHeader>
              <CardTitle>Country Explorer Offline Notice</CardTitle>
              <CardDescription>
                Educational indicators and country profiles are temporarily unavailable.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-secondary-ink leading-relaxed">
              <p>
                The Country Education Explorer provides longitudinal indicator exploration, missing value tracking (&lsquo;—&rsquo;), and gender disaggregation across sovereign entities and regional aggregates.
              </p>
              <p>
                Please ensure the validated research export is generated and placed in the application data directory.
              </p>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  const { data } = dataStatus;

  // Build entity summaries strictly filtering observed indicator records
  const summaries: EntitySummary[] = data.entities.map((entity) => {
    const oosObs = getLatestObservation(data, entity.code, 'oos_total_count', 'observed');
    const noFormalObs = getLatestObservation(data, entity.code, 'no_formal_edu_pct', 'observed');
    const laysObs = getLatestObservation(data, entity.code, 'learning_adjusted_years', 'observed');
    const priority = data.priorities.find((p) => p.entityCode.toUpperCase() === entity.code.toUpperCase());

    return {
      code: entity.code,
      name: entity.name,
      entityType: entity.entityType,
      oos: {
        value: oosObs?.value ?? null,
        year: oosObs?.year ?? null,
      },
      noFormal: {
        value: noFormalObs?.value ?? null,
        year: noFormalObs?.year ?? null,
      },
      lays: {
        value: laysObs?.value ?? null,
        year: laysObs?.year ?? null,
      },
      priority: priority
        ? {
            tier: priority.tier,
            score: priority.score,
            status: priority.status,
          }
        : null,
    };
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono uppercase tracking-wider text-secondary-ink">
                Historical evidence
              </span>
              <DataClassificationBadge kind="observed" year={null} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal">
              Country Education Explorer
            </h1>
            <p className="text-sm text-secondary-ink mt-0.5">
              Search {data.entities.length} countries, territories and aggregate records. Compare available historical indicators, check their years and open a profile for details.
            </p>
          </div>
        </div>

        <CountryExplorerClient entities={summaries} />
      </div>
    </AppShell>
  );
}
