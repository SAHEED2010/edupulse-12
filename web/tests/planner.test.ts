import { describe, it, expect } from 'vitest';
import {
  calculatePlannerScenarios,
  validatePlannerInputs,
  toMinorUnits,
  toMajorUnits,
  type PlannerInputs,
} from '@/lib/calculations/planner';

describe('Sustainable Resource Planner Calculation Engine', () => {
  it('correctly calculates the canonical acceptance test from docs/RESOURCE_PLANNER.md', () => {
    // 1,000 learners, 1 book each, budget NGN 2,500,000, new 3,500, reuse 750, stock 400
    const inputs: PlannerInputs = {
      targetLearners: 1000,
      booksPerLearner: 1,
      budget: 2500000,
      newUnitCost: 3500,
      reusableStock: 400,
      reusedUnitCost: 750,
      currency: 'NGN',
    };

    const result = calculatePlannerScenarios(inputs);

    // New-only: 714 learners, cost 2,499,000, remaining 1,000
    expect(result.scenarios.newOnly.suppliedLearners).toBe(714);
    expect(result.scenarios.newOnly.newBooksSupplied).toBe(714);
    expect(result.scenarios.newOnly.cost).toBe(714 * 3500);
    expect(result.scenarios.newOnly.remainingBudget).toBe(2500000 - 714 * 3500);
    expect(result.scenarios.newOnly.unmetLearners).toBe(286);

    // Mixed: 1,000 learners (400 reused + 600 new), cost 2,400,000, remaining 100,000
    expect(result.scenarios.mixed.suppliedLearners).toBe(1000);
    expect(result.scenarios.mixed.reusedBooksSupplied).toBe(400);
    expect(result.scenarios.mixed.newBooksSupplied).toBe(600);
    expect(result.scenarios.mixed.cost).toBe(2400000);
    expect(result.scenarios.mixed.remainingBudget).toBe(100000);
    expect(result.scenarios.mixed.unmetLearners).toBe(0);

    // Baseline comparison at equal reach
    expect(result.scenarios.mixed.equalReachNewBaselineCost).toBe(3500000);
    expect(result.scenarios.mixed.purchasesAvoided).toBe(400);
    expect(result.scenarios.mixed.costSavingsVsNewBaseline).toBe(1100000);
  });

  describe('Decimal Currency Precision (Integer Minor Units)', () => {
    it('accurately calculates scenarios with decimal currency amounts without floating-point drift', () => {
      // 100 learners, 1 book each, budget $1,250.75, new $15.50, reuse $4.25, stock 50
      const inputs: PlannerInputs = {
        targetLearners: 100,
        booksPerLearner: 1,
        budget: 1250.75,
        newUnitCost: 15.5,
        reusableStock: 50,
        reusedUnitCost: 4.25,
        currency: 'USD',
        currencyDecimals: 2,
      };

      const result = calculatePlannerScenarios(inputs);
      const { mixed } = result.scenarios;

      // In minor units (cents):
      // Budget: 125,075 cents
      // Reuse unit: 425 cents
      // New unit: 1,550 cents
      // 50 reused books cost 50 * 425 = 21,250 cents
      // Remaining for new: 125,075 - 21,250 = 103,825 cents
      // New books affordable: floor(103,825 / 1,550) = 66 (capped at remaining demand 50) -> 50 new books
      // Total books: 50 reused + 50 new = 100 books (100 learners)
      // Mixed cost: 50 * 425 + 50 * 1550 = 21,250 + 77,500 = 98,750 cents ($987.50)
      // Remaining: 125,075 - 98,750 = 26,325 cents ($263.25)
      expect(mixed.suppliedLearners).toBe(100);
      expect(mixed.reusedBooksSupplied).toBe(50);
      expect(mixed.newBooksSupplied).toBe(50);
      expect(mixed.costMinor).toBe(98750);
      expect(mixed.cost).toBe(987.5);
      expect(mixed.remainingBudgetMinor).toBe(26325);
      expect(mixed.remainingBudget).toBe(263.25);
      expect(mixed.equalReachNewBaselineCostMinor).toBe(100 * 1550);
      expect(mixed.equalReachNewBaselineCost).toBe(1550);
      expect(mixed.costSavingsVsNewBaseline).toBe(562.5);
    });

    it('handles exact affordability boundaries (exact balance to zero remaining)', () => {
      // 10 learners, 1 book each, new unit cost 10.00, budget exactly 70.00
      const inputs: PlannerInputs = {
        targetLearners: 10,
        booksPerLearner: 1,
        budget: 70.0,
        newUnitCost: 10.0,
        reusableStock: 0,
        reusedUnitCost: 5.0,
      };

      const result = calculatePlannerScenarios(inputs);
      expect(result.scenarios.newOnly.suppliedLearners).toBe(7);
      expect(result.scenarios.newOnly.cost).toBe(70.0);
      expect(result.scenarios.newOnly.remainingBudget).toBe(0.0);
      expect(result.scenarios.newOnly.remainingBudgetMinor).toBe(0);
    });

    it('respects exact 1-minor-unit deficit (cannot afford kit by 1 cent)', () => {
      // New unit cost 10.00 ($10.00 = 1000 cents)
      // Budget is $9.99 (999 cents) -> cannot afford 1 book
      const inputs: PlannerInputs = {
        targetLearners: 1,
        booksPerLearner: 1,
        budget: 9.99,
        newUnitCost: 10.0,
        reusableStock: 0,
        reusedUnitCost: 5.0,
      };

      const result = calculatePlannerScenarios(inputs);
      expect(result.scenarios.newOnly.suppliedLearners).toBe(0);
      expect(result.scenarios.newOnly.cost).toBe(0);
      expect(result.scenarios.newOnly.remainingBudget).toBe(9.99);
      expect(result.scenarios.newOnly.remainingBudgetMinor).toBe(999);
    });

    it('rejects unsupported currency precision rather than silently rounding monetary inputs', () => {
      // 100.555 has 3 decimal places when currencyDecimals = 2
      expect(() => toMinorUnits(100.555, 2)).toThrow(/Unsupported currency precision/);
      expect(() => toMinorUnits(10.5, 0)).toThrow(/Unsupported currency precision/);
      expect(() => toMinorUnits(5.12345, 4)).toThrow(/Unsupported currency precision/);

      // In planner inputs
      const invalidInputs: PlannerInputs = {
        targetLearners: 10,
        booksPerLearner: 1,
        budget: 1000.555, // 3 decimal places
        newUnitCost: 10.0,
        reusableStock: 0,
        reusedUnitCost: 5.0,
        currencyDecimals: 2,
      };

      const errors = validatePlannerInputs(invalidInputs);
      expect(errors.some((e) => e.includes('Unsupported currency precision'))).toBe(true);
      expect(() => calculatePlannerScenarios(invalidInputs)).toThrow(/Unsupported currency precision/);
    });

    it('validates currencyDecimals to be an integer between 0 and 4', () => {
      expect(() => toMinorUnits(100, -1)).toThrow(/Invalid currencyDecimals/);
      expect(() => toMinorUnits(100, 5)).toThrow(/Invalid currencyDecimals/);
      expect(() => toMinorUnits(100, 2.5)).toThrow(/Invalid currencyDecimals/);
      expect(() => toMajorUnits(100, 5)).toThrow(/Invalid currencyDecimals/);

      const invalidDecimalsInputs: PlannerInputs = {
        targetLearners: 10,
        booksPerLearner: 1,
        budget: 1000,
        newUnitCost: 10,
        reusableStock: 0,
        reusedUnitCost: 5,
        currencyDecimals: 6,
      };

      const errors = validatePlannerInputs(invalidDecimalsInputs);
      expect(errors.some((e) => e.includes('Currency decimals must be an integer between 0 and 4'))).toBe(true);
    });
  });

  describe('Safe Integer Boundaries & Overflow Prevention', () => {
    it('detects and rejects total demand exceeding Number.MAX_SAFE_INTEGER', () => {
      const inputs: PlannerInputs = {
        targetLearners: Number.MAX_SAFE_INTEGER,
        booksPerLearner: 2,
        budget: 1000,
        newUnitCost: 10,
        reusableStock: 0,
        reusedUnitCost: 5,
      };

      const errors = validatePlannerInputs(inputs);
      expect(errors.some((e) => e.includes('safe integer'))).toBe(true);
      expect(() => calculatePlannerScenarios(inputs)).toThrow(/Invalid planner inputs/);
    });

    it('rejects monetary amounts in minor units exceeding Number.MAX_SAFE_INTEGER', () => {
      const inputs: PlannerInputs = {
        targetLearners: 10,
        booksPerLearner: 1,
        budget: Number.MAX_SAFE_INTEGER, // In cents, MAX_SAFE_INTEGER * 100 overflows
        newUnitCost: 10,
        reusableStock: 0,
        reusedUnitCost: 5,
      };

      const errors = validatePlannerInputs(inputs);
      expect(errors.some((e) => e.includes('safe integer'))).toBe(true);
    });

    it('handles large safe numbers within valid bounds', () => {
      const inputs: PlannerInputs = {
        targetLearners: 1_000_000, // 1 million learners
        booksPerLearner: 2, // 2 million books
        budget: 50_000_000, // 50 million major units
        newUnitCost: 20,
        reusableStock: 500_000,
        reusedUnitCost: 5,
      };

      const result = calculatePlannerScenarios(inputs);
      expect(result.totalDemand).toBe(2_000_000);
      expect(result.scenarios.mixed.suppliedLearners).toBe(1_000_000);
      expect(result.scenarios.mixed.reusedBooksSupplied).toBe(500_000);
      expect(result.scenarios.mixed.newBooksSupplied).toBe(1_500_000);
    });
  });

  describe('Edge Cases and Invariants', () => {
    it('handles zero budget with free reuse (cr = 0)', () => {
      const inputs: PlannerInputs = {
        targetLearners: 500,
        booksPerLearner: 1,
        budget: 0,
        newUnitCost: 2000,
        reusableStock: 300,
        reusedUnitCost: 0,
      };

      const result = calculatePlannerScenarios(inputs);

      expect(result.scenarios.newOnly.suppliedLearners).toBe(0);
      expect(result.scenarios.reuseOnly.suppliedLearners).toBe(300);
      expect(result.scenarios.reuseOnly.cost).toBe(0);
      expect(result.scenarios.mixed.suppliedLearners).toBe(300);
      expect(result.scenarios.mixed.reusedBooksSupplied).toBe(300);
      expect(result.scenarios.mixed.newBooksSupplied).toBe(0);
      expect(result.scenarios.mixed.cost).toBe(0);
      expect(result.scenarios.mixed.remainingBudget).toBe(0);
    });

    it('handles zero stock (S = 0)', () => {
      const inputs: PlannerInputs = {
        targetLearners: 500,
        booksPerLearner: 1,
        budget: 1000000,
        newUnitCost: 2000,
        reusableStock: 0,
        reusedUnitCost: 500,
      };

      const result = calculatePlannerScenarios(inputs);

      expect(result.scenarios.reuseOnly.suppliedLearners).toBe(0);
      expect(result.scenarios.reuseOnly.cost).toBe(0);
      expect(result.scenarios.mixed.reusedBooksSupplied).toBe(0);
      expect(result.scenarios.mixed.newBooksSupplied).toBe(500);
      expect(result.scenarios.mixed.suppliedLearners).toBe(500);
      expect(result.scenarios.mixed.cost).toBe(1000000);
    });

    it('handles reuse more expensive than new (cr > cn)', () => {
      const inputs: PlannerInputs = {
        targetLearners: 100,
        booksPerLearner: 1,
        budget: 300000,
        newUnitCost: 2000,
        reusableStock: 100,
        reusedUnitCost: 4000, // Reuse is more expensive
      };

      const result = calculatePlannerScenarios(inputs);

      // Mixed should prioritize new first
      expect(result.scenarios.mixed.newBooksSupplied).toBe(100);
      expect(result.scenarios.mixed.reusedBooksSupplied).toBe(0);
      expect(result.scenarios.mixed.cost).toBe(200000);
      expect(result.scenarios.mixed.remainingBudget).toBe(100000);
    });

    it('handles equal unit costs (cr = cn)', () => {
      const inputs: PlannerInputs = {
        targetLearners: 100,
        booksPerLearner: 1,
        budget: 200000,
        newUnitCost: 2000,
        reusableStock: 60,
        reusedUnitCost: 2000,
      };

      const result = calculatePlannerScenarios(inputs);

      // Tie-break favors reuse
      expect(result.scenarios.mixed.reusedBooksSupplied).toBe(60);
      expect(result.scenarios.mixed.newBooksSupplied).toBe(40);
      expect(result.scenarios.mixed.suppliedLearners).toBe(100);
    });

    it('caps at total demand even when budget is virtually unlimited', () => {
      const inputs: PlannerInputs = {
        targetLearners: 50,
        booksPerLearner: 2, // Demand = 100
        budget: 100000000,
        newUnitCost: 1000,
        reusableStock: 200,
        reusedUnitCost: 500,
      };

      const result = calculatePlannerScenarios(inputs);

      expect(result.totalDemand).toBe(100);
      expect(result.scenarios.newOnly.totalBooksSupplied).toBe(100);
      expect(result.scenarios.mixed.totalBooksSupplied).toBe(100);
      expect(result.scenarios.mixed.suppliedLearners).toBe(50);
    });

    it('enforces full kit rule when k > 1 (fractional kits rounded down)', () => {
      const inputs: PlannerInputs = {
        targetLearners: 100,
        booksPerLearner: 3, // Each learner needs 3 books
        budget: 10000,
        newUnitCost: 1000, // Can afford 10 books max -> 3 complete kits (9 books)
        reusableStock: 0,
        reusedUnitCost: 500,
      };

      const result = calculatePlannerScenarios(inputs);

      expect(result.scenarios.newOnly.suppliedLearners).toBe(3);
      expect(result.scenarios.newOnly.totalBooksSupplied).toBe(9);
      expect(result.scenarios.newOnly.cost).toBe(9000);
      expect(result.scenarios.newOnly.remainingBudget).toBe(1000);
    });

    it('handles zero demand (L = 0)', () => {
      const inputs: PlannerInputs = {
        targetLearners: 0,
        booksPerLearner: 1,
        budget: 50000,
        newUnitCost: 1000,
        reusableStock: 50,
        reusedUnitCost: 500,
      };

      const result = calculatePlannerScenarios(inputs);

      expect(result.totalDemand).toBe(0);
      expect(result.scenarios.mixed.suppliedLearners).toBe(0);
      expect(result.scenarios.mixed.cost).toBe(0);
      expect(result.scenarios.mixed.remainingBudget).toBe(50000);
    });

    it('validates and rejects invalid input bounds', () => {
      expect(
        validatePlannerInputs({
          targetLearners: -1,
          booksPerLearner: 1,
          budget: 1000,
          newUnitCost: 100,
          reusableStock: 0,
          reusedUnitCost: 50,
        }).length
      ).toBeGreaterThan(0);

      expect(
        validatePlannerInputs({
          targetLearners: 10,
          booksPerLearner: 0,
          budget: 1000,
          newUnitCost: 100,
          reusableStock: 0,
          reusedUnitCost: 50,
        }).length
      ).toBeGreaterThan(0);

      expect(
        validatePlannerInputs({
          targetLearners: 10,
          booksPerLearner: 1,
          budget: 1000,
          newUnitCost: 0, // cn must be > 0
          reusableStock: 0,
          reusedUnitCost: 50,
        }).length
      ).toBeGreaterThan(0);
    });
  });

  describe('Conversion Utilities', () => {
    it('accurately converts to and from minor units with standard 2 decimals', () => {
      expect(toMinorUnits(12.34)).toBe(1234);
      expect(toMajorUnits(1234)).toBe(12.34);
      expect(toMinorUnits(0.01)).toBe(1);
      expect(toMajorUnits(1)).toBe(0.01);
      expect(toMinorUnits(0)).toBe(0);
      expect(toMajorUnits(0)).toBe(0);
    });
  });
});
