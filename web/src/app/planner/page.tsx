'use client';

import * as React from 'react';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { DataClassificationBadge } from '@/components/common/DataClassificationBadge';
import { PlannerSimulator } from '@/features/planner/PlannerSimulator';

function PlannerContent() {
  const searchParams = useSearchParams();
  const countryParam = searchParams.get('country')?.toUpperCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono uppercase text-forest font-semibold">
              Flagship Decision Engine &bull; SDG 12
            </span>
            <DataClassificationBadge kind="scenario" />
            {countryParam && (
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-paper border border-whisper-rule text-secondary-ink">
                Country Context: {countryParam}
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

      <PlannerSimulator initialCountryCode={countryParam} />
    </div>
  );
}

export default function PlannerPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="p-8 text-sm text-secondary-ink">Loading planner...</div>}>
        <PlannerContent />
      </Suspense>
    </AppShell>
  );
}
