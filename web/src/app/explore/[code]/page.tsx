import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { loadEducationData } from '@/lib/data/loader';

interface CountryProfilePageProps {
  params: Promise<{ code: string }>;
}

export default async function CountryProfilePage({ params }: CountryProfilePageProps) {
  const { code } = await params;
  const dataStatus = loadEducationData();

  return (
    <AppShell>
      <div className="space-y-8 max-w-4xl">
        <div>
          <div className="text-xs font-mono uppercase text-secondary-ink mb-1">
            Country Profile &bull; {code.toUpperCase()}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal">
            Education Profile: {code.toUpperCase()}
          </h1>
          <p className="text-sm text-secondary-ink mt-1">
            Historical indicator trends, gender parity indicators, and connection to the resource planner.
          </p>
        </div>

        <DataStatusBanner statusResult={dataStatus} />

        <Card>
          <CardHeader>
            <CardTitle>Screen Specification (Awaiting Stitch Design Approval)</CardTitle>
            <CardDescription>
              Per docs/STITCH.md and docs/REQUIREMENTS.md (R03 P0):
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-secondary-ink leading-relaxed">
            <p>
              Shows latest available indicator years independently (e.g. Nigeria 2020 LAYS 5.04 yrs, No Formal Education 23%).
              Retains original observation years without pretending disparate indicators share contemporaneous dates.
            </p>
            <p>
              Provides direct pathway to Sustainable Resource Planner with optional country context.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
