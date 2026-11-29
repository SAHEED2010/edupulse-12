/**
 * EduPulse 12 Sustainable Resource Planner
 * Pure TypeScript implementation following docs/RESOURCE_PLANNER.md
 */

export interface PlannerInputs {
  targetLearners: number; // L >= 0, integer
  booksPerLearner: number; // k >= 1, integer
  budget: number; // B >= 0
  newUnitCost: number; // cn > 0
  reusableStock: number; // S >= 0, integer
  reusedUnitCost: number; // cr >= 0
  currency?: string; // default e.g. 'NGN' or 'USD'
}

export interface ScenarioResult {
  name: 'new_only' | 'reuse_only' | 'mixed';
  suppliedLearners: number;
  unmetLearners: number;
  newBooksSupplied: number;
  reusedBooksSupplied: number;
  totalBooksSupplied: number;
  cost: number;
  remainingBudget: number;
  purchasesAvoided: number;
  equalReachNewBaselineCost: number;
  costSavingsVsNewBaseline: number;
}

export interface PlannerComparison {
  inputs: PlannerInputs;
  totalDemand: number;
  scenarios: {
    newOnly: ScenarioResult;
    reuseOnly: ScenarioResult;
    mixed: ScenarioResult;
  };
}

/**
 * Validates planner inputs according to specification boundaries.
 */
export function validatePlannerInputs(inputs: PlannerInputs): string[] {
  const errors: string[] = [];

  if (
    !Number.isInteger(inputs.targetLearners) ||
    inputs.targetLearners < 0
  ) {
    errors.push('Target learners (L) must be a non-negative integer.');
  }

  if (
    !Number.isInteger(inputs.booksPerLearner) ||
    inputs.booksPerLearner < 1
  ) {
    errors.push('Books per learner (k) must be an integer greater than or equal to 1.');
  }

  if (!Number.isFinite(inputs.budget) || inputs.budget < 0) {
    errors.push('Budget (B) must be a non-negative finite number.');
  }

  if (!Number.isFinite(inputs.newUnitCost) || inputs.newUnitCost <= 0) {
    errors.push('New unit cost (cn) must be a positive finite number greater than 0.');
  }

  if (
    !Number.isInteger(inputs.reusableStock) ||
    inputs.reusableStock < 0
  ) {
    errors.push('Reusable stock (S) must be a non-negative integer.');
  }

  if (!Number.isFinite(inputs.reusedUnitCost) || inputs.reusedUnitCost < 0) {
    errors.push('Reused unit cost (cr) must be a non-negative finite number.');
  }

  return errors;
}

/**
 * Calculates resource allocation scenarios comparing new-only, reuse-only, and mixed strategies.
 */
export function calculatePlannerScenarios(
  inputs: PlannerInputs
): PlannerComparison {
  const validationErrors = validatePlannerInputs(inputs);
  if (validationErrors.length > 0) {
    throw new Error(`Invalid planner inputs: ${validationErrors.join(' ')}`);
  }

  const {
    targetLearners: L,
    booksPerLearner: k,
    budget: B,
    newUnitCost: cn,
    reusableStock: S,
    reusedUnitCost: cr,
  } = inputs;

  const demand = L * k;

  if (demand === 0) {
    const emptyScenario = (name: 'new_only' | 'reuse_only' | 'mixed'): ScenarioResult => ({
      name,
      suppliedLearners: 0,
      unmetLearners: 0,
      newBooksSupplied: 0,
      reusedBooksSupplied: 0,
      totalBooksSupplied: 0,
      cost: 0,
      remainingBudget: B,
      purchasesAvoided: 0,
      equalReachNewBaselineCost: 0,
      costSavingsVsNewBaseline: 0,
    });

    return {
      inputs,
      totalDemand: 0,
      scenarios: {
        newOnly: emptyScenario('new_only'),
        reuseOnly: emptyScenario('reuse_only'),
        mixed: emptyScenario('mixed'),
      },
    };
  }

  // --- Scenario 1: New-Only ---
  const maxNewAffordable = Math.min(demand, Math.floor(B / cn));
  const newOnlyKits = Math.floor(maxNewAffordable / k);
  const newOnlyNewBooks = newOnlyKits * k;
  const newOnlyReusedBooks = 0;
  const newOnlyCost = newOnlyNewBooks * cn;
  const newOnlyRemaining = B - newOnlyCost;
  const newOnlySupplied = newOnlyKits;
  const newOnlyUnmet = L - newOnlySupplied;
  const newOnlyEqualReachBaseline = newOnlyNewBooks * cn;

  const newOnlyResult: ScenarioResult = {
    name: 'new_only',
    suppliedLearners: newOnlySupplied,
    unmetLearners: newOnlyUnmet,
    newBooksSupplied: newOnlyNewBooks,
    reusedBooksSupplied: newOnlyReusedBooks,
    totalBooksSupplied: newOnlyNewBooks,
    cost: newOnlyCost,
    remainingBudget: newOnlyRemaining,
    purchasesAvoided: 0,
    equalReachNewBaselineCost: newOnlyEqualReachBaseline,
    costSavingsVsNewBaseline: 0,
  };

  // --- Scenario 2: Reuse-Only ---
  let maxReuseAffordable: number;
  if (cr > 0) {
    maxReuseAffordable = Math.min(demand, S, Math.floor(B / cr));
  } else {
    maxReuseAffordable = Math.min(demand, S);
  }
  const reuseOnlyKits = Math.floor(maxReuseAffordable / k);
  const reuseOnlyReusedBooks = reuseOnlyKits * k;
  const reuseOnlyNewBooks = 0;
  const reuseOnlyCost = reuseOnlyReusedBooks * cr;
  const reuseOnlyRemaining = B - reuseOnlyCost;
  const reuseOnlySupplied = reuseOnlyKits;
  const reuseOnlyUnmet = L - reuseOnlySupplied;
  const reuseOnlyEqualReachBaseline = reuseOnlyReusedBooks * cn;
  const reuseOnlySavings = reuseOnlyEqualReachBaseline - reuseOnlyCost;

  const reuseOnlyResult: ScenarioResult = {
    name: 'reuse_only',
    suppliedLearners: reuseOnlySupplied,
    unmetLearners: reuseOnlyUnmet,
    newBooksSupplied: reuseOnlyNewBooks,
    reusedBooksSupplied: reuseOnlyReusedBooks,
    totalBooksSupplied: reuseOnlyReusedBooks,
    cost: reuseOnlyCost,
    remainingBudget: reuseOnlyRemaining,
    purchasesAvoided: reuseOnlyReusedBooks,
    equalReachNewBaselineCost: reuseOnlyEqualReachBaseline,
    costSavingsVsNewBaseline: reuseOnlySavings,
  };

  // --- Scenario 3: Mixed Optimum ---
  let mixedNew = 0;
  let mixedReused = 0;

  if (cr <= cn) {
    // Reuse is cheaper or equal: prioritize reuse first
    const maxReusedAffordable =
      cr > 0 ? Math.min(demand, S, Math.floor(B / cr)) : Math.min(demand, S);
    const remBudgetForNew = B - maxReusedAffordable * cr;
    const maxNewAffordableWithRem = Math.min(
      demand - maxReusedAffordable,
      Math.floor(remBudgetForNew / cn)
    );
    const maxTotalBooks = maxReusedAffordable + maxNewAffordableWithRem;
    const mixedKits = Math.floor(maxTotalBooks / k);
    const targetBooks = mixedKits * k;

    // Cheapest mix to provide targetBooks (maximize reuse up to S and targetBooks)
    mixedReused = Math.min(targetBooks, S);
    mixedNew = targetBooks - mixedReused;

    // Safety check against budget rounding edge cases
    if (mixedNew * cn + mixedReused * cr > B) {
      // Step down kits if necessary
      const adjustedKits = Math.max(0, mixedKits - 1);
      const adjTargetBooks = adjustedKits * k;
      mixedReused = Math.min(adjTargetBooks, S);
      mixedNew = adjTargetBooks - mixedReused;
    }
  } else {
    // Reuse is more expensive: prioritize new first
    const maxNewAff = Math.min(demand, Math.floor(B / cn));
    const remBudgetForReuse = B - maxNewAff * cn;
    const maxReusedAff =
      cr > 0
        ? Math.min(demand - maxNewAff, S, Math.floor(remBudgetForReuse / cr))
        : Math.min(demand - maxNewAff, S);
    const maxTotalBooks = maxNewAff + maxReusedAff;
    const mixedKits = Math.floor(maxTotalBooks / k);
    const targetBooks = mixedKits * k;

    // Cheapest mix to provide targetBooks (maximize new first)
    mixedNew = Math.min(targetBooks, Math.floor(B / cn), demand);
    mixedReused = targetBooks - mixedNew;

    if (mixedNew * cn + mixedReused * cr > B) {
      const adjustedKits = Math.max(0, mixedKits - 1);
      const adjTargetBooks = adjustedKits * k;
      mixedNew = Math.min(adjTargetBooks, Math.floor(B / cn), demand);
      mixedReused = adjTargetBooks - mixedNew;
    }
  }

  const mixedTotalBooks = mixedNew + mixedReused;
  const mixedKits = Math.floor(mixedTotalBooks / k);
  const mixedCost = mixedNew * cn + mixedReused * cr;
  const mixedRemaining = B - mixedCost;
  const mixedSupplied = mixedKits;
  const mixedUnmet = L - mixedSupplied;
  const mixedEqualReachBaseline = mixedTotalBooks * cn;
  const mixedSavings = mixedEqualReachBaseline - mixedCost;

  const mixedResult: ScenarioResult = {
    name: 'mixed',
    suppliedLearners: mixedSupplied,
    unmetLearners: mixedUnmet,
    newBooksSupplied: mixedNew,
    reusedBooksSupplied: mixedReused,
    totalBooksSupplied: mixedTotalBooks,
    cost: mixedCost,
    remainingBudget: mixedRemaining,
    purchasesAvoided: mixedReused,
    equalReachNewBaselineCost: mixedEqualReachBaseline,
    costSavingsVsNewBaseline: mixedSavings,
  };

  return {
    inputs,
    totalDemand: demand,
    scenarios: {
      newOnly: newOnlyResult,
      reuseOnly: reuseOnlyResult,
      mixed: mixedResult,
    },
  };
}
