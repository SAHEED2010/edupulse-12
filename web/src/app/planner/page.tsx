import { AppShell } from '@/components/layout/AppShell';
import { DataClassificationBadge } from '@/components/common/DataClassificationBadge';
import { PlannerSimulator } from '@/features/planner/PlannerSimulator';

interface PlannerPageProps {
  searchParams?: Promise<{ country?: string }>;
}

export default async function PlannerPage({ searchParams }: PlannerPageProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const initialCountry = resolvedSearchParams?.country?.toUpperCase();

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono uppercase text-forest font-semibold">
                Flagship Decision Engine &bull; SDG 12
              </span>
              <DataClassificationBadge kind="scenario" />
              {initialCountry && (
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-paper border border-whisper-rule text-secondary-ink">
                  Country Context: {initialCountry}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal">
              Sustainable Resource Planner
            </h1>
            <p className="text-sm text-secondary-ink mt-0.5 max-w-3xl">
              Simulate textbook distribution strategies under budgetary constraints. Compare baseline new procurement against circular reuse refurbishment at exact equal learner reach.
            </p>
          </div>
        </div>

        <PlannerSimulator initialCountryCode={initialCountry} />
      </div>
    </AppShell>
  );
}
