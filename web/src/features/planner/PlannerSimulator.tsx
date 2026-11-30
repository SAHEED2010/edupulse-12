'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { calculatePlannerScenarios } from '@/lib/calculations/planner';
import { CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';

interface PlannerSimulatorProps {
  initialCountryCode?: string;
}

export function PlannerSimulator({ initialCountryCode }: PlannerSimulatorProps) {
  // Input states with robust defaults
  const [targetLearners, setTargetLearners] = React.useState<number>(1000);
  const [booksPerLearner, setBooksPerLearner] = React.useState<number>(1);
  const [budget, setBudget] = React.useState<number>(2500000);
  const [newUnitCost, setNewUnitCost] = React.useState<number>(3500);
  const [reusableStock, setReusableStock] = React.useState<number>(400);
  const [reusedUnitCost, setReusedUnitCost] = React.useState<number>(750);
  const [currency] = React.useState<string>('NGN');
  const currencyDecimals = 2;

  // Real-time calculation using verified engine
  const calculation = React.useMemo(() => {
    try {
      return calculatePlannerScenarios({
        targetLearners: targetLearners,
        booksPerLearner: booksPerLearner,
        budget: budget,
        newUnitCost: newUnitCost,
        reusableStock: reusableStock,
        reusedUnitCost: reusedUnitCost,
        currency,
        currencyDecimals,
      });
    } catch {
      return null;
    }
  }, [
    targetLearners,
    booksPerLearner,
    budget,
    newUnitCost,
    reusableStock,
    reusedUnitCost,
    currency,
    currencyDecimals,
  ]);

  const handleResetDefaults = () => {
    setTargetLearners(1000);
    setBooksPerLearner(1);
    setBudget(2500000);
    setNewUnitCost(3500);
    setReusableStock(400);
    setReusedUnitCost(750);
  };

  const mixed = calculation?.scenarios.mixed;

  const totalDemand = targetLearners * booksPerLearner;
  const reuseSharePct = totalDemand > 0 ? (((mixed?.reusedBooksSupplied ?? 0) / totalDemand) * 100).toFixed(0) : '0';
  const newSharePct = totalDemand > 0 ? (((mixed?.newBooksSupplied ?? 0) / totalDemand) * 100).toFixed(0) : '0';

  return (
    <div className="space-y-6">
      {/* Simulation Controls Header Banner */}
      <div className="p-3.5 rounded bg-[#EAF3EE] border border-[#BBDAC7] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-status-complete">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-status-complete" />
          <span>
            <strong className="text-charcoal font-semibold">Hypothetical scenario: </strong>
            Valid scenarios stay within the entered budget and supply complete textbook kits.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetDefaults}
            className="h-7 text-xs gap-1 bg-surface"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Defaults
          </Button>
        </div>
      </div>

      {/* 5 / 7 Asymmetric Desktop Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Interactive Parameters (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="border-whisper-rule bg-surface">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold text-charcoal">
                  Your planning inputs
                </CardTitle>
                <span className="text-[11px] font-mono text-secondary-ink uppercase">
                  {currency} Units
                </span>
              </div>
              <CardDescription className="text-xs text-secondary-ink">
                {initialCountryCode ? `Country context only: ${initialCountryCode}. ` : ''}Enter your own assumptions. National indicators do not set local demand or stock. Include inspection, preparation, transport and distribution costs.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Target Learners */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="targetLearners" className="text-xs font-semibold text-charcoal">
                    Target Learners (L)
                  </label>
                  <span className="text-xs font-mono font-bold text-forest tabular-nums">
                    {targetLearners.toLocaleString()}
                  </span>
                </div>
                <input
                  id="targetLearners"
                  type="number"
                  min="0"
                  step="1"
                  value={targetLearners}
                  onChange={(e) => setTargetLearners(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-sm bg-surface border border-whisper-rule rounded focus:outline-none focus:ring-1 focus:ring-forest text-charcoal font-mono tabular-nums"
                />
                <input
                  type="range"
                  aria-label="Adjust target learners"
                  min="0"
                  max="10000"
                  step="50"
                  value={Math.min(10000, targetLearners)}
                  onChange={(e) => setTargetLearners(Number(e.target.value))}
                  className="w-full accent-forest cursor-pointer"
                />
              </div>

              {/* Books Per Learner */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="booksPerLearner" className="text-xs font-semibold text-charcoal">
                    Books per learner
                  </label>
                  <span className="text-xs font-mono font-bold text-charcoal tabular-nums">
                    {booksPerLearner}
                  </span>
                </div>
                <input
                  id="booksPerLearner"
                  type="number"
                  min="1"
                  step="1"
                  value={booksPerLearner}
                  onChange={(e) => setBooksPerLearner(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-sm bg-surface border border-whisper-rule rounded focus:outline-none focus:ring-1 focus:ring-forest text-charcoal font-mono tabular-nums"
                />
              </div>

              {/* Total Demand Preview */}
              <div className="p-2.5 rounded bg-paper border border-whisper-rule flex items-center justify-between text-xs">
                <span className="text-secondary-ink">Total Textbook Demand:</span>
                <span className="font-mono font-bold text-charcoal tabular-nums">
                  {totalDemand.toLocaleString()} books
                </span>
              </div>

              {/* Available Budget */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="budget" className="text-xs font-semibold text-charcoal">
                    Available Budget (B)
                  </label>
                  <span className="text-xs font-mono font-bold text-charcoal tabular-nums">
                    {currency} {budget.toLocaleString()}
                  </span>
                </div>
                <input
                  id="budget"
                  type="number"
                  min="0"
                  step="0.01"
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-sm bg-surface border border-whisper-rule rounded focus:outline-none focus:ring-1 focus:ring-forest text-charcoal font-mono tabular-nums"
                />
              </div>

              <div className="border-t border-whisper-rule pt-3 space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-secondary-ink">
                  Stock & Cost Parameters
                </h4>

                {/* Usable Reusable Stock */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="reusableStock" className="text-xs font-medium text-charcoal">
                      Usable Reusable Stock (S)
                    </label>
                    <span className="text-xs font-mono text-secondary-ink tabular-nums">
                      {reusableStock.toLocaleString()} units
                    </span>
                  </div>
                  <input
                    id="reusableStock"
                    type="number"
                    min="0"
                    step="1"
                    value={reusableStock}
                    onChange={(e) => setReusableStock(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-sm bg-surface border border-whisper-rule rounded focus:outline-none focus:ring-1 focus:ring-forest text-charcoal font-mono tabular-nums"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* New Unit Cost */}
                  <div className="space-y-1.5">
                    <label htmlFor="newUnitCost" className="text-xs font-medium text-charcoal">
                      New book cost (NGN)
                    </label>
                    <input
                      id="newUnitCost"
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={newUnitCost}
                      onChange={(e) => setNewUnitCost(Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs bg-surface border border-whisper-rule rounded focus:outline-none focus:ring-1 focus:ring-forest text-charcoal font-mono tabular-nums"
                    />
                  </div>

                  {/* Reused Unit Cost */}
                  <div className="space-y-1.5">
                    <label htmlFor="reusedUnitCost" className="text-xs font-medium text-charcoal">
                      Reuse cost (NGN)
                    </label>
                    <input
                      id="reusedUnitCost"
                      type="number"
                      min="0"
                      step="0.01"
                      value={reusedUnitCost}
                      onChange={(e) => setReusedUnitCost(Number(e.target.value))}
                      className="w-full px-3 py-1.5 text-xs bg-surface border border-whisper-rule rounded focus:outline-none focus:ring-1 focus:ring-forest text-charcoal font-mono tabular-nums"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Comparative Analytical Results (7 cols) */}
        {!calculation ? (
          <div role="alert" className="lg:col-span-7 p-5 rounded border border-whisper-rule bg-surface text-sm">
            Check your inputs. Counts must be nonnegative whole numbers, books per learner and new cost must be positive, and currency amounts must be within supported precision and size.
          </div>
        ) : (
          <PlannerResults calculation={calculation} currency={currency} reuseSharePct={reuseSharePct} newSharePct={newSharePct} />
        )}
      </div>
    </div>
  );
}

function PlannerResults({ calculation, currency, reuseSharePct, newSharePct }: {
  calculation: ReturnType<typeof calculatePlannerScenarios>;
  currency: string;
  reuseSharePct: string;
  newSharePct: string;
}) {
  const { newOnly, reuseOnly, mixed } = calculation.scenarios;
  const targetLearners = calculation.inputs.targetLearners;
  const equalReachBaselineCost = mixed.equalReachNewBaselineCost;
  const equalReachSavings = mixed.costSavingsVsNewBaseline;
  const purchasesAvoided = mixed.purchasesAvoided;
  return (
        <div className="lg:col-span-7 space-y-6">
          {/* Circular Allocation Visual Breakdown */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-forest" />
                  <CardTitle className="text-base font-semibold text-charcoal">
                    Recommended Circular Strategy (SDG 12)
                  </CardTitle>
                </div>
                <Badge variant="complete">Optimized</Badge>
              </div>
              <CardDescription className="text-xs text-secondary-ink">
                Maximizes complete learner kits, then minimizes cost. Reuse is preferred when costs tie.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Stacked Visual Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-secondary-ink font-mono">
                  <span>Reused: {mixed.reusedBooksSupplied.toLocaleString()} ({reuseSharePct}%)</span>
                  <span>New: {mixed.newBooksSupplied.toLocaleString()} ({newSharePct}%)</span>
                </div>
                <div className="h-3 w-full rounded-full bg-paper overflow-hidden flex border border-whisper-rule">
                  <div
                    style={{ width: `${Math.min(100, Number(reuseSharePct))}%` }}
                    className="bg-forest h-full transition-all duration-300"
                    title={`Reused books: ${mixed.reusedBooksSupplied.toLocaleString()}`}
                  />
                  <div
                    style={{ width: `${Math.min(100, Number(newSharePct))}%` }}
                    className="bg-secondary-ink/40 h-full transition-all duration-300"
                    title={`New books: ${mixed.newBooksSupplied.toLocaleString()}`}
                  />
                </div>
              </div>

              {/* Economic & Environmental Impact Highlights */}
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded bg-[#EAF3EE] border border-[#BBDAC7]">
                  <span className="text-[11px] font-semibold text-forest uppercase tracking-wider block">
                    Equal-reach savings
                  </span>
                  <div className="text-lg font-bold text-charcoal mt-0.5 font-mono tabular-nums">
                    {currency} {equalReachSavings.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-secondary-ink">vs. purchasing all-new</span>
                </div>

                <div className="p-3 rounded bg-surface border border-whisper-rule">
                  <span className="text-[11px] font-semibold text-secondary-ink uppercase tracking-wider block">
                    Purchases Avoided
                  </span>
                  <div className="text-lg font-bold text-charcoal mt-0.5 font-mono tabular-nums">
                    {purchasesAvoided.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-secondary-ink">potential new purchases avoided</span>
                </div>

                <div className="p-3 rounded bg-surface border border-whisper-rule">
                  <span className="text-[11px] font-semibold text-secondary-ink uppercase tracking-wider block">
                    Learners Supplied
                  </span>
                  <div className="text-lg font-bold text-forest mt-0.5 font-mono tabular-nums">
                    {mixed.suppliedLearners.toLocaleString()}
                  </div>
                  <span className="text-[10px] text-secondary-ink">
                    of {targetLearners.toLocaleString()} target ({targetLearners ? `${((mixed.suppliedLearners / targetLearners) * 100).toFixed(0)}%` : 'not applicable'})
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Strategy Comparison Cards */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            {/* New-Only Strategy Card */}
            <div className="p-4 rounded border border-whisper-rule bg-surface space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-xs text-charcoal uppercase tracking-wider">
                  New-Only
                </h4>
                <span className="text-[10px] font-mono text-secondary-ink">Baseline</span>
              </div>
              <div className="text-xs space-y-1.5 text-secondary-ink">
                <div className="flex justify-between items-baseline gap-2">
                  <span className="shrink-0">Supplied:</span>
                  <span className="font-semibold text-charcoal tabular-nums">
                    {newOnly.suppliedLearners.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-2">
                  <span className="shrink-0">Unmet:</span>
                  <span className="font-semibold text-charcoal tabular-nums">
                    {newOnly.unmetLearners.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-2">
                  <span className="shrink-0">Total Cost:</span>
                  <span className="font-semibold text-charcoal tabular-nums text-right">
                    {currency} {newOnly.cost.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-2">
                  <span className="shrink-0">Remaining:</span>
                  <span className="font-semibold text-charcoal tabular-nums text-right">
                    {currency} {newOnly.remainingBudget.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Reuse-Only Strategy Card */}
            <div className="p-4 rounded border border-whisper-rule bg-surface space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-xs text-charcoal uppercase tracking-wider">
                  Reuse-Only
                </h4>
                <span className="text-[10px] font-mono text-secondary-ink">Stock-Capped</span>
              </div>
              <div className="text-xs space-y-1.5 text-secondary-ink">
                <div className="flex justify-between items-baseline gap-2">
                  <span className="shrink-0">Supplied:</span>
                  <span className="font-semibold text-charcoal tabular-nums">
                    {reuseOnly.suppliedLearners.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-2">
                  <span className="shrink-0">Unmet:</span>
                  <span className="font-semibold text-charcoal tabular-nums">
                    {reuseOnly.unmetLearners.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-2">
                  <span className="shrink-0">Total Cost:</span>
                  <span className="font-semibold text-charcoal tabular-nums text-right">
                    {currency} {reuseOnly.cost.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-2">
                  <span className="shrink-0">Remaining:</span>
                  <span className="font-semibold text-charcoal tabular-nums text-right">
                    {currency} {reuseOnly.remainingBudget.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Mixed Strategy Card */}
            <div className="p-4 rounded border-2 border-forest bg-[#F7FAF8] space-y-2 relative">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-xs text-forest uppercase tracking-wider">
                  Mixed Optimum
                </h4>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-forest text-white">
                  Best Value
                </span>
              </div>
              <div className="text-xs space-y-1.5 text-secondary-ink">
                <div className="flex justify-between items-baseline gap-2">
                  <span className="shrink-0">Supplied:</span>
                  <span className="font-bold text-forest tabular-nums">
                    {mixed.suppliedLearners.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-2">
                  <span className="shrink-0">Unmet:</span>
                  <span className="font-semibold text-charcoal tabular-nums">
                    {mixed.unmetLearners.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-2">
                  <span className="shrink-0">Total Cost:</span>
                  <span className="font-semibold text-charcoal tabular-nums text-right">
                    {currency} {mixed.cost.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-baseline gap-2">
                  <span className="shrink-0">Remaining:</span>
                  <span className="font-semibold text-charcoal tabular-nums text-right">
                    {currency} {mixed.remainingBudget.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Equal-Reach Methodological Note */}
          <div className="p-3.5 rounded bg-paper border border-whisper-rule text-xs text-secondary-ink space-y-1">
            <span className="font-semibold text-charcoal block">
              Why compare at equal coverage?
            </span>
            <p>
              To provide a truthful economic appraisal, our baseline comparison computes the cost to reach exactly the same {mixed.suppliedLearners.toLocaleString()} learners purely via new procurement ({currency} {equalReachBaselineCost.toLocaleString()}). The net savings of {currency} {equalReachSavings.toLocaleString()} is a hypothetical cost difference at equal coverage, not measured environmental impact.
            </p>
          </div>
        </div>
  );
}
