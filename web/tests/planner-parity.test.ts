import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { calculatePlannerScenarios } from '../src/lib/calculations/planner';
const cases = JSON.parse(readFileSync(resolve(process.cwd(), '../contracts/planner-cases.json'), 'utf8')) as {input:number[];result:Record<string,Record<string,number>>}[];
describe('shared planner contract',()=>{for(const c of cases) it(JSON.stringify(c.input),()=>{const [targetLearners,booksPerLearner,budget,newUnitCost,reusedUnitCost,reusableStock]=c.input;const a=calculatePlannerScenarios({targetLearners,booksPerLearner,budget:budget/100,newUnitCost:newUnitCost/100,reusedUnitCost:reusedUnitCost/100,reusableStock});for(const s of Object.values(a.scenarios)) expect({learners:s.suppliedLearners,new:s.newBooksSupplied,reused:s.reusedBooksSupplied,cost:s.costMinor,remaining:s.remainingBudgetMinor,unmet:s.unmetLearners,equal_reach_savings:s.costSavingsVsNewBaselineMinor}).toEqual(c.result[s.name]);});});
