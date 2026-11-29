/**
 * EduPulse 12 Sustainable Resource Planner
 * Pure TypeScript implementation following docs/RESOURCE_PLANNER.md
 * Uses integer minor currency units for exact precision and validates safe integer bounds.
 */

export interface PlannerInputs {
  targetLearners: number; // L >= 0, integer
  booksPerLearner: number; // k >= 1, integer
  budget: number; // B >= 0 (major units, e.g. 2,500,000 or 1,250.75)
  newUnitCost: number; // cn > 0 (major units, e.g. 3,500 or 35.50)
  reusableStock: number; // S >= 0, integer
  reusedUnitCost: number; // cr >= 0 (major units, e.g. 750 or 7.25)
  currency?: string; // default e.g. 'NGN' | 'USD'
  currencyDecimals?: number; // default 2 (e.g. 100 minor units per major unit)
}

export interface ScenarioResult {
  name: 'new_only' | 'reuse_only' | 'mixed';
  suppliedLearners: number;
  unmetLearners: number;
  newBooksSupplied: number;
  reusedBooksSupplied: number;
  totalBooksSupplied: number;
  // Major currency units (for display)
  cost: number;
  remainingBudget: number;
  equalReachNewBaselineCost: number;
  costSavingsVsNewBaseline: number;
  // Exact integer minor currency units (for financial precision & verification)
  costMinor: number;
  remainingBudgetMinor: number;
  equalReachNewBaselineCostMinor: number;
  costSavingsVsNewBaselineMinor: number;
  purchasesAvoided: number;
}

export interface PlannerComparison {
  inputs: PlannerInputs;
  totalDemand: number;
  currencyDecimals: number;
  scenarios: {
    newOnly: ScenarioResult;
    reuseOnly: ScenarioResult;
    mixed: ScenarioResult;
  };
}

/**
 * Converts a major currency value to integer minor units (e.g. cents, kobo).
 * Avoids IEEE-754 floating point precision errors.
 * Rejects unsupported currency precision rather than silently rounding monetary inputs.
 */
export function toMinorUnits(value: number, decimals = 2): number {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 4) {
    throw new Error(`Invalid currencyDecimals: ${decimals}. Must be an integer between 0 and 4.`);
  }
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid monetary amount: ${value}. Must be a non-negative finite number.`);
  }

  const factor = Math.pow(10, decimals);
  const scaled = value * factor;
  const rounded = Math.round(scaled);

  // Validate that input does not have finer precision than supported by decimals
  if (Math.abs(scaled - rounded) > 1e-7) {
    throw new Error(
      `Unsupported currency precision: ${value} has more fractional digits than allowed for ${decimals} decimal places.`
    );
  }

  if (!Number.isSafeInteger(rounded)) {
    throw new Error(`Monetary amount exceeds safe integer bounds: ${value}`);
  }
  return rounded;
}

/**
 * Converts integer minor units back to major units.
 */
export function toMajorUnits(minor: number, decimals = 2): number {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 4) {
    throw new Error(`Invalid currencyDecimals: ${decimals}. Must be an integer between 0 and 4.`);
  }
  if (!Number.isSafeInteger(minor)) {
    throw new Error(`Minor unit amount exceeds safe integer bounds: ${minor}`);
  }
  const factor = Math.pow(10, decimals);
  return Number((minor / factor).toFixed(decimals));
}

/**
 * Validates planner inputs according to specification boundaries and safe integer limits.
 */
export function validatePlannerInputs(inputs: PlannerInputs): string[] {
  const errors: string[] = [];

  if (inputs.currencyDecimals !== undefined) {
    if (!Number.isInteger(inputs.currencyDecimals) || inputs.currencyDecimals < 0 || inputs.currencyDecimals > 4) {
      errors.push('Currency decimals must be an integer between 0 and 4.');
    }
  }

  const decimals =
    inputs.currencyDecimals !== undefined &&
    Number.isInteger(inputs.currencyDecimals) &&
    inputs.currencyDecimals >= 0 &&
    inputs.currencyDecimals <= 4
      ? inputs.currencyDecimals
      : 2;

  if (!Number.isInteger(inputs.targetLearners) || inputs.targetLearners < 0) {
    errors.push('Target learners (L) must be a non-negative integer.');
  } else if (!Number.isSafeInteger(inputs.targetLearners)) {
    errors.push('Target learners (L) exceeds maximum safe integer limit.');
  }

  if (!Number.isInteger(inputs.booksPerLearner) || inputs.booksPerLearner < 1) {
    errors.push('Books per learner (k) must be an integer greater than or equal to 1.');
  } else if (!Number.isSafeInteger(inputs.booksPerLearner)) {
    errors.push('Books per learner (k) exceeds maximum safe integer limit.');
  }

  if (Number.isInteger(inputs.targetLearners) && Number.isInteger(inputs.booksPerLearner)) {
    if (inputs.booksPerLearner > 0 && inputs.targetLearners > Math.floor(Number.MAX_SAFE_INTEGER / inputs.booksPerLearner)) {
      errors.push('Total demand (L * k) exceeds maximum safe integer limit.');
    }
  }

  if (!Number.isFinite(inputs.budget) || inputs.budget < 0) {
    errors.push('Budget (B) must be a non-negative finite number.');
  } else {
    try {
      toMinorUnits(inputs.budget, decimals);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid monetary amount';
      errors.push(`Budget: ${msg}`);
    }
  }

  if (!Number.isFinite(inputs.newUnitCost) || inputs.newUnitCost <= 0) {
    errors.push('New unit cost (cn) must be a positive finite number greater than 0.');
  } else {
    try {
      const minor = toMinorUnits(inputs.newUnitCost, decimals);
      if (minor <= 0) {
        errors.push('New unit cost in minor currency units must be at least 1 minor unit.');
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid monetary amount';
      errors.push(`New unit cost: ${msg}`);
    }
  }

  if (!Number.isInteger(inputs.reusableStock) || inputs.reusableStock < 0) {
    errors.push('Reusable stock (S) must be a non-negative integer.');
  } else if (!Number.isSafeInteger(inputs.reusableStock)) {
    errors.push('Reusable stock (S) exceeds maximum safe integer limit.');
  }

  if (!Number.isFinite(inputs.reusedUnitCost) || inputs.reusedUnitCost < 0) {
    errors.push('Reused unit cost (cr) must be a non-negative finite number.');
  } else {
    try {
      toMinorUnits(inputs.reusedUnitCost, decimals);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid monetary amount';
      errors.push(`Reused unit cost: ${msg}`);
    }
  }

  return errors;
}

/**
 * Asserts all mathematical allocation invariants on a scenario result.
 */
export function verifyScenarioInvariants(
  scenario: ScenarioResult,
  demand: number,
  stock: number,
  budgetMinor: number,
  newUnitCostMinor: number,
  k: number
): void {
  const { newBooksSupplied: N, reusedBooksSupplied: R, totalBooksSupplied: T } = scenario;

  // Invariant 1: Non-negative integer counts
  if (!Number.isInteger(N) || N < 0 || !Number.isInteger(R) || R < 0 || !Number.isInteger(T) || T < 0) {
    throw new Error(`Invariant failed: Book counts must be non-negative integers. N=${N}, R=${R}`);
  }

  // Invariant 2: Total supplied books equals N + R and does not exceed demand
  if (T !== N + R) {
    throw new Error(`Invariant failed: Total books (${T}) != new (${N}) + reused (${R})`);
  }
  if (T > demand) {
    throw new Error(`Invariant failed: Total books (${T}) exceeds total demand (${demand})`);
  }

  // Invariant 3: Reused books cannot exceed available reusable stock
  if (R > stock) {
    throw new Error(`Invariant failed: Reused books (${R}) exceeds reusable stock (${stock})`);
  }

  // Invariant 4: Supplied books must strictly form complete learner kits
  if (T % k !== 0) {
    throw new Error(`Invariant failed: Total books (${T}) must be a multiple of kit size (${k})`);
  }

  // Invariant 5: Cost in minor units cannot exceed budget in minor units
  if (scenario.costMinor > budgetMinor) {
    throw new Error(`Invariant failed: Scenario cost (${scenario.costMinor}) exceeds budget (${budgetMinor})`);
  }

  // Invariant 6: Remaining budget equals budget minus cost
  if (scenario.remainingBudgetMinor !== budgetMinor - scenario.costMinor) {
    throw new Error('Invariant failed: Remaining budget minor units calculation mismatch');
  }

  // Invariant 7: Equal reach new baseline equals total books * new unit cost
  const expectedBaselineMinor = T * newUnitCostMinor;
  if (scenario.equalReachNewBaselineCostMinor !== expectedBaselineMinor) {
    throw new Error('Invariant failed: Equal-reach baseline minor calculation mismatch');
  }

  // Invariant 8: Cost savings equals equal reach baseline minus scenario cost
  const expectedSavingsMinor = expectedBaselineMinor - scenario.costMinor;
  if (scenario.costSavingsVsNewBaselineMinor !== expectedSavingsMinor) {
    throw new Error('Invariant failed: Cost savings minor calculation mismatch');
  }

  // Invariant 9: Purchases avoided strictly equals reused books supplied
  if (scenario.purchasesAvoided !== R) {
    throw new Error(`Invariant failed: Purchases avoided (${scenario.purchasesAvoided}) != reused books (${R})`);
  }
}

/**
 * Calculates resource allocation scenarios comparing new-only, reuse-only, and mixed strategies.
 * All core math runs in integer minor units (cents/kobo) to ensure exact precision.
 */
export function calculatePlannerScenarios(inputs: PlannerInputs): PlannerComparison {
  const validationErrors = validatePlannerInputs(inputs);
  if (validationErrors.length > 0) {
    throw new Error(`Invalid planner inputs: ${validationErrors.join(' ')}`);
  }

  const decimals = inputs.currencyDecimals ?? 2;
  const {
    targetLearners: L,
    booksPerLearner: k,
    budget: B,
    newUnitCost: cn,
    reusableStock: S,
    reusedUnitCost: cr,
  } = inputs;

  const demand = L * k;
  const budgetMinor = toMinorUnits(B, decimals);
  const cnMinor = toMinorUnits(cn, decimals);
  const crMinor = toMinorUnits(cr, decimals);

  // Helper to build a validated ScenarioResult
  const buildResult = (
    name: 'new_only' | 'reuse_only' | 'mixed',
    N: number,
    R: number
  ): ScenarioResult => {
    const totalBooks = N + R;
    const suppliedLearners = Math.floor(totalBooks / k);
    const unmetLearners = L - suppliedLearners;

    const costMinor = N * cnMinor + R * crMinor;
    const remainingBudgetMinor = budgetMinor - costMinor;
    const equalReachNewBaselineCostMinor = totalBooks * cnMinor;
    const costSavingsVsNewBaselineMinor = equalReachNewBaselineCostMinor - costMinor;

    const res: ScenarioResult = {
      name,
      suppliedLearners,
      unmetLearners,
      newBooksSupplied: N,
      reusedBooksSupplied: R,
      totalBooksSupplied: totalBooks,
      cost: toMajorUnits(costMinor, decimals),
      remainingBudget: toMajorUnits(remainingBudgetMinor, decimals),
      equalReachNewBaselineCost: toMajorUnits(equalReachNewBaselineCostMinor, decimals),
      costSavingsVsNewBaseline: toMajorUnits(costSavingsVsNewBaselineMinor, decimals),
      costMinor,
      remainingBudgetMinor,
      equalReachNewBaselineCostMinor,
      costSavingsVsNewBaselineMinor,
      purchasesAvoided: R,
    };

    verifyScenarioInvariants(res, demand, S, budgetMinor, cnMinor, k);
    return res;
  };

  if (demand === 0) {
    return {
      inputs,
      totalDemand: 0,
      currencyDecimals: decimals,
      scenarios: {
        newOnly: buildResult('new_only', 0, 0),
        reuseOnly: buildResult('reuse_only', 0, 0),
        mixed: buildResult('mixed', 0, 0),
      },
    };
  }

  // --- Scenario 1: New-Only ---
  const maxNewAffordable = Math.min(demand, Math.floor(budgetMinor / cnMinor));
  const newOnlyKits = Math.floor(maxNewAffordable / k);
  const newOnlyN = newOnlyKits * k;
  const newOnlyResult = buildResult('new_only', newOnlyN, 0);

  // --- Scenario 2: Reuse-Only ---
  let maxReuseAffordable: number;
  if (crMinor > 0) {
    maxReuseAffordable = Math.min(demand, S, Math.floor(budgetMinor / crMinor));
  } else {
    maxReuseAffordable = Math.min(demand, S);
  }
  const reuseOnlyKits = Math.floor(maxReuseAffordable / k);
  const reuseOnlyR = reuseOnlyKits * k;
  const reuseOnlyResult = buildResult('reuse_only', 0, reuseOnlyR);

  // --- Scenario 3: Mixed Optimum ---
  let mixedN = 0;
  let mixedR = 0;

  if (crMinor <= cnMinor) {
    // Reuse is cheaper or equal: prioritize reuse first
    const maxReusedAff =
      crMinor > 0
        ? Math.min(demand, S, Math.floor(budgetMinor / crMinor))
        : Math.min(demand, S);
    const remBudgetMinor = budgetMinor - maxReusedAff * crMinor;
    const maxNewAffWithRem = Math.min(
      demand - maxReusedAff,
      Math.floor(remBudgetMinor / cnMinor)
    );
    const maxTotalBooks = maxReusedAff + maxNewAffWithRem;
    const mixedKits = Math.floor(maxTotalBooks / k);
    const targetBooks = mixedKits * k;

    // Cheapest mix to provide targetBooks: take maximum reuse first
    mixedR = Math.min(targetBooks, S);
    mixedN = targetBooks - mixedR;

    // Safety boundary check
    if (mixedN * cnMinor + mixedR * crMinor > budgetMinor) {
      const adjustedKits = Math.max(0, mixedKits - 1);
      const adjTargetBooks = adjustedKits * k;
      mixedR = Math.min(adjTargetBooks, S);
      mixedN = adjTargetBooks - mixedR;
    }
  } else {
    // Reuse is more expensive: prioritize new first
    const maxNewAff = Math.min(demand, Math.floor(budgetMinor / cnMinor));
    const remBudgetMinor = budgetMinor - maxNewAff * cnMinor;
    const maxReusedAff =
      crMinor > 0
        ? Math.min(demand - maxNewAff, S, Math.floor(remBudgetMinor / crMinor))
        : Math.min(demand - maxNewAff, S);
    const maxTotalBooks = maxNewAff + maxReusedAff;
    const mixedKits = Math.floor(maxTotalBooks / k);
    const targetBooks = mixedKits * k;

    mixedN = Math.min(targetBooks, Math.floor(budgetMinor / cnMinor), demand);
    mixedR = targetBooks - mixedN;

    if (mixedN * cnMinor + mixedR * crMinor > budgetMinor) {
      const adjustedKits = Math.max(0, mixedKits - 1);
      const adjTargetBooks = adjustedKits * k;
      mixedN = Math.min(adjTargetBooks, Math.floor(budgetMinor / cnMinor), demand);
      mixedR = adjTargetBooks - mixedN;
    }
  }

  const mixedResult = buildResult('mixed', mixedN, mixedR);

  return {
    inputs,
    totalDemand: demand,
    currencyDecimals: decimals,
    scenarios: {
      newOnly: newOnlyResult,
      reuseOnly: reuseOnlyResult,
      mixed: mixedResult,
    },
  };
}
