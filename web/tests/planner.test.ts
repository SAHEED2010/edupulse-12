import { describe, it, expect } from 'vitest';
import {
  calculatePlannerScenarios,
  validatePlannerInputs,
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
