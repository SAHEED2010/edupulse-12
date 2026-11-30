import { readFileSync } from 'node:fs';
import path from 'node:path';
import { it, expect } from 'vitest';
import { validateResearchIntegrity } from '@/lib/data/loader';
import { EducationExportPayloadSchema } from '@/lib/validation/schemas';
const fixture = () => EducationExportPayloadSchema.parse(JSON.parse(readFileSync(path.join(__dirname,'fixtures/valid-export.json'),'utf8')));
it('rejects semantic corruption despite valid structure', () => {
  const mutations: ((d: ReturnType<typeof fixture>) => void)[] = [
    d => { d.methodologyVersion='legacy'; },
    d => { d.entities.push(d.entities[0]); },
    d => { d.sources.push(d.sources[0]); },
    d => { d.observations[0].sourceId='unknown'; },
    d => { d.priorities[0].available=2; },
    d => { d.predictions[0].residualYears=1; },
  ];
  expect(() => validateResearchIntegrity(fixture())).not.toThrow();
  for(const mutate of mutations) {
    const d=fixture(); mutate(d);
    expect(EducationExportPayloadSchema.safeParse(d).success).toBe(true);
    expect(() => validateResearchIntegrity(d)).toThrow();
  }
});
