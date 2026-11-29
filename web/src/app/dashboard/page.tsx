import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { loadEducationData } from '@/lib/data/loader';

export default function DashboardPage() {
  const dataStatus = loadEducationData();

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
            <CardTitle>Screen Specification (Awaiting Stitch Design Approval)</CardTitle>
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
