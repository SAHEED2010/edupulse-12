import { expect, it } from 'vitest';
import { calculatePlannerScenarios } from '@/lib/calculations/planner';

it('matches an independent exhaustive allocation oracle', () => {
  for (let L=0; L<=4; L++) for(let k=1;k<=3;k++)
  for(let B=0;B<=12;B++) for(let cn=1;cn<=4;cn++)
  for(let cr=0;cr<=5;cr++) for(let S=0;S<=4;S++) {
    const actual=calculatePlannerScenarios({targetLearners:L,booksPerLearner:k,budget:B,newUnitCost:cn,reusedUnitCost:cr,reusableStock:S,currencyDecimals:0});
    for(const scenario of Object.values(actual.scenarios)) {
      let best=[0,0,0];
      for(let n=0;n<=L*k;n++) for(let r=0;r<=Math.min(S,L*k-n);r++) {
        if ((n+r)%k || n*cn+r*cr>B || (scenario.name==='new_only' && r) || (scenario.name==='reuse_only' && n)) continue;
        const candidate=[(n+r)/k,n*cn+r*cr,r];
        if(candidate[0]>best[0] || (candidate[0]===best[0] && (candidate[1]<best[1] || (candidate[1]===best[1] && candidate[2]>best[2])))) best=candidate;
      }
      const observed=[scenario.suppliedLearners,scenario.costMinor,scenario.reusedBooksSupplied];
      if(observed.some((v,i)=>v!==best[i])) throw new Error(JSON.stringify({L,k,B,cn,cr,S,scenario:scenario.name,observed,best}));
    }
  }
  expect(true).toBe(true);
}, 30000);
