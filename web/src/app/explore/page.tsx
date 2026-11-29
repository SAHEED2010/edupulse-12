import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { loadEducationData } from '@/lib/data/loader';

export default function ExplorePage() {
  const dataStatus = loadEducationData();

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
            <CardTitle>Screen Specification (Awaiting Stitch Design Approval)</CardTitle>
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
