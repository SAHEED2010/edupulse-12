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
              Searchable indicator database covering 205 entities (2015–2020) with provenance and missing-data indicators.
            </p>
          </div>

          <DataStatusBanner statusResult={dataStatus} />

          <Card>
            <CardHeader>
              <CardTitle>Screen Specification (Awaiting Synchronized Data)</CardTitle>
              <CardDescription>
                Per docs/STITCH.md and docs/REQUIREMENTS.md (R02 P0):
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-secondary-ink leading-relaxed">
              <p>
                Search entities, filter indicators and years, view data sources and units.
                Missing values are rendered as explicit unavailable states (&lsquo;—&rsquo;), never zero.
              </p>
              <p>
                Select any country or territory to inspect its longitudinal profile and gender disparities.
              </p>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  const { data } = dataStatus;

  // Build entity summaries
  const summaries: EntitySummary[] = data.entities.map((entity) => {
    const oosObs = getLatestObservation(data, entity.code, 'oos_total_count');
    const noFormalObs = getLatestObservation(data, entity.code, 'no_formal_edu_pct');
    const laysObs = getLatestObservation(data, entity.code, 'learning_adjusted_years');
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
                Indicator Atlas
              </span>
              <DataClassificationBadge kind="observed" year={2020} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal">
              Country Education Explorer
            </h1>
            <p className="text-sm text-secondary-ink mt-0.5">
              Longitudinal educational indicator database covering 205 entities with authentic observation years and provenance.
            </p>
          </div>
        </div>

        <CountryExplorerClient entities={summaries} />
      </div>
    </AppShell>
  );
}
