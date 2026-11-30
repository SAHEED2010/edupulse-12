import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { DataClassificationBadge } from '@/components/common/DataClassificationBadge';
import { loadEducationData } from '@/lib/data/loader';
import { PrioritiesClient } from '@/features/priorities/PrioritiesClient';

export default function PrioritiesPage() {
  const dataStatus = loadEducationData();

  if (dataStatus.status !== 'ready' || !dataStatus.data) {
    return (
      <AppShell>
        <div className="space-y-8 max-w-4xl">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal">
              Priority Intelligence & Need Assessment
            </h1>
            <p className="text-sm text-secondary-ink mt-1">
              Separated evaluation cohorts: complete comparable assessments vs provisional records.
            </p>
          </div>

          <DataStatusBanner statusResult={dataStatus} />

          <Card>
            <CardHeader>
              <CardTitle>Priority Intelligence Offline Notice</CardTitle>
              <CardDescription>
                Educational priority intelligence and multi-criteria assessments are temporarily unavailable.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-secondary-ink leading-relaxed">
              <p>
                The platform strictly separates complete comparable cohorts from provisional records to prevent misleading rankings.
                Please ensure the validated research export is generated and placed in the application data directory.
              </p>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  const { data } = dataStatus;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono uppercase tracking-wider text-secondary-ink">
                Decision Support
              </span>
              <DataClassificationBadge kind="observed" year={null} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal">
              Where education needs overlap
            </h1>
            <p className="text-sm text-secondary-ink mt-0.5">
              Compare countries with all three required indicators. Incomplete evidence is shown separately. Scores are relative to the complete group, not probabilities or funding recommendations.
            </p>
          </div>
        </div>

        <PrioritiesClient
          priorities={data.priorities}
          entities={data.entities}
        />
      </div>
    </AppShell>
  );
}
