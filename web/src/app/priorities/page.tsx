import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { loadEducationData } from '@/lib/data/loader';

export default function PrioritiesPage() {
  const dataStatus = loadEducationData();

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
            <CardTitle>Screen Specification (Awaiting Stitch Design Approval)</CardTitle>
            <CardDescription>
              Per docs/STITCH.md and docs/REQUIREMENTS.md (R04 P0):
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-secondary-ink leading-relaxed">
            <p>
              Strictly separates the approved complete cohort (106 records with all 3 legacy components) from incomplete/provisional records (95 records).
              Never ranks provisional cohorts directly against complete cohorts.
            </p>
            <p>
              Explicitly breaks down normalized contributing factors: learning deficit, no-formal education share, and log10 out-of-school scale.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
