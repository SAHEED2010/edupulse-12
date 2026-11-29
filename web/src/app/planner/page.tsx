import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { DataClassificationBadge } from '@/components/common/DataClassificationBadge';
import { calculatePlannerScenarios } from '@/lib/calculations/planner';
import { CheckCircle2 } from 'lucide-react';

export default function PlannerPage() {
  // Demonstration using the canonical example from docs/RESOURCE_PLANNER.md
  const sampleComparison = calculatePlannerScenarios({
    targetLearners: 1000,
    booksPerLearner: 1,
    budget: 2500000,
    newUnitCost: 3500,
    reusableStock: 400,
    reusedUnitCost: 750,
    currency: 'NGN',
    currencyDecimals: 2,
  });

  const { newOnly, reuseOnly, mixed } = sampleComparison.scenarios;

  return (
    <AppShell>
      <div className="space-y-8 max-w-4xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-mono uppercase text-forest font-semibold mb-1">
              Flagship Decision Engine &bull; SDG 12
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal">
              Sustainable Resource Planner
            </h1>
            <p className="text-sm text-secondary-ink mt-1">
              Decision support for textbook allocation: compare new-only, reuse-only, and mixed refurbishment strategies at equal reach.
            </p>
          </div>
          <DataClassificationBadge kind="scenario" />
        </div>

        {/* Reference Verification Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle>Calculation Engine Verification (RESOURCE_PLANNER.md)</CardTitle>
              <span className="inline-flex items-center gap-1 text-xs text-status-complete font-medium bg-[#EAF3EE] px-2 py-0.5 rounded border border-[#BBDAC7]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Invariants Asserted
              </span>
            </div>
            <CardDescription>
              Verified pure TypeScript scenario calculation engine with exact integer kits and equal-reach baseline comparison:
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-mono bg-paper p-4 rounded border border-whisper-rule">
              <div>
                <span className="text-secondary-ink block">Target Learners (L):</span>
                <span className="font-semibold text-charcoal">1,000 learners</span>
              </div>
              <div>
                <span className="text-secondary-ink block">Kit Size (k):</span>
                <span className="font-semibold text-charcoal">1 book/learner</span>
              </div>
              <div>
                <span className="text-secondary-ink block">Budget (B):</span>
                <span className="font-semibold text-charcoal">NGN 2,500,000.00</span>
              </div>
              <div>
                <span className="text-secondary-ink block">New Unit Cost (cn):</span>
                <span className="font-semibold text-charcoal">NGN 3,500.00</span>
              </div>
              <div>
                <span className="text-secondary-ink block">Reusable Stock (S):</span>
                <span className="font-semibold text-charcoal">400 units</span>
              </div>
              <div>
                <span className="text-secondary-ink block">Reused Unit Cost (cr):</span>
                <span className="font-semibold text-charcoal">NGN 750.00</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded border border-whisper-rule bg-surface space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm text-charcoal">New-Only Strategy</h4>
                  <span className="text-[10px] font-mono text-secondary-ink">Baseline</span>
                </div>
                <div className="text-xs space-y-1 text-secondary-ink">
                  <div>Supplied Learners: <span className="font-semibold text-charcoal tabular-nums">{newOnly.suppliedLearners}</span></div>
                  <div>Unmet Learners: <span className="font-semibold text-charcoal tabular-nums">{newOnly.unmetLearners}</span></div>
                  <div>Cost: <span className="font-semibold text-charcoal tabular-nums">NGN {newOnly.cost.toLocaleString()}</span></div>
                  <div>Remaining: <span className="font-semibold text-charcoal tabular-nums">NGN {newOnly.remainingBudget.toLocaleString()}</span></div>
                  <div className="text-[11px] text-secondary-ink/80 pt-1 border-t border-whisper-rule">Minor Units: {newOnly.costMinor.toLocaleString()} kobo</div>
                </div>
              </div>

              <div className="p-4 rounded border border-whisper-rule bg-surface space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm text-charcoal">Reuse-Only Strategy</h4>
                  <span className="text-[10px] font-mono text-secondary-ink">Stock-Capped</span>
                </div>
                <div className="text-xs space-y-1 text-secondary-ink">
                  <div>Supplied Learners: <span className="font-semibold text-charcoal tabular-nums">{reuseOnly.suppliedLearners}</span></div>
                  <div>Unmet Learners: <span className="font-semibold text-charcoal tabular-nums">{reuseOnly.unmetLearners}</span></div>
                  <div>Cost: <span className="font-semibold text-charcoal tabular-nums">NGN {reuseOnly.cost.toLocaleString()}</span></div>
                  <div>Remaining: <span className="font-semibold text-charcoal tabular-nums">NGN {reuseOnly.remainingBudget.toLocaleString()}</span></div>
                  <div className="text-[11px] text-secondary-ink/80 pt-1 border-t border-whisper-rule">Purchases Avoided: {reuseOnly.purchasesAvoided}</div>
                </div>
              </div>

              <div className="p-4 rounded border border-forest bg-forest-selected space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm text-forest">Mixed Optimum</h4>
                  <span className="text-[10px] font-mono text-forest bg-white px-1.5 py-0.5 rounded border border-[#BBDAC7]">Recommended</span>
                </div>
                <div className="text-xs space-y-1 text-charcoal">
                  <div>Supplied Learners: <span className="font-semibold tabular-nums">{mixed.suppliedLearners}</span> (100% reach)</div>
                  <div>Mix: <span className="font-semibold tabular-nums">{mixed.reusedBooksSupplied} reused + {mixed.newBooksSupplied} new</span></div>
                  <div>Cost: <span className="font-semibold tabular-nums">NGN {mixed.cost.toLocaleString()}</span></div>
                  <div>Purchases Avoided: <span className="font-semibold tabular-nums">{mixed.purchasesAvoided} units</span></div>
                  <div>Cost Savings: <span className="font-semibold tabular-nums text-forest font-bold">NGN {mixed.costSavingsVsNewBaseline.toLocaleString()}</span></div>
                  <div className="text-[11px] text-secondary-ink pt-1 border-t border-[#BBDAC7]">Minor Units: {mixed.costMinor.toLocaleString()} kobo</div>
                </div>
              </div>
            </div>

            <p className="text-xs text-secondary-ink leading-relaxed pt-2">
              Note: Comparisons are made at equal reach against a hypothetical new-only baseline. No emissions or waste prevention claims are made without empirical material factors.
            </p>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
