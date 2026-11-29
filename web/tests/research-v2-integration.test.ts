import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { loadEducationData } from '@/lib/data/loader';
import { EducationExportPayloadSchema } from '@/lib/validation/schemas';

const GENERATED_EXPORT_PATH = path.join(
  process.cwd(),
  'src',
  'data',
  'generated',
  'education-export.json'
);

describe('Revised Research Candidate (A03 / v2) Integration Verification', () => {
  it('validates and verifies full semantic integrity of real revised export if generated', () => {
    if (!fs.existsSync(GENERATED_EXPORT_PATH)) {
      // If generated export is absent in a bare environment, loader handles it gracefully
      const unavailableResult = loadEducationData(GENERATED_EXPORT_PATH);
      expect(unavailableResult.status).toBe('unavailable');
      return;
    }

    const result = loadEducationData(GENERATED_EXPORT_PATH);
    expect(result.status).toBe('ready');
    expect(result.data).not.toBeNull();

    if (result.status === 'ready') {
      const data = result.data;
      expect(data.schemaVersion).toBe('1.0.0');

      // Verify schema compliance via Zod
      const parseResult = EducationExportPayloadSchema.safeParse(data);
      expect(parseResult.success).toBe(true);

      if (data.methodologyVersion === 'research-v2-candidate') {
        // Invariant 1: Priorities breakdown
        const comparable = data.priorities.filter((p) => p.status === 'comparable');
        const provisional = data.priorities.filter((p) => p.status === 'provisional');
        const unavailable = data.priorities.filter((p) => p.status === 'unavailable');

        expect(comparable).toHaveLength(106);
        expect(provisional).toHaveLength(95);
        expect(unavailable).toHaveLength(3);

        // Invariant 2: Complete cohort scores vs Provisional null scores
        for (const p of comparable) {
          expect(p.available).toBe(3);
          expect(p.score).toBeGreaterThanOrEqual(0);
          expect(p.score).toBeLessThanOrEqual(100);
          expect(p.tier).toBeNull(); // A03 research candidate assigns no arbitrary tier cutoffs
        }

        for (const p of provisional) {
          expect(p.available).toBeGreaterThanOrEqual(1);
          expect(p.available).toBeLessThanOrEqual(2);
          expect(p.score).toBeNull(); // Guardrail: never score incomplete records
          expect(p.tier).toBeNull();
        }

        for (const p of unavailable) {
          expect(p.available).toBe(0);
          expect(p.score).toBeNull();
          expect(p.tier).toBeNull();
        }

        // Invariant 3: Prediction evaluations (Out-of-fold vs Unlabelled Inference)
        const outOfFold = data.predictions.filter((q) => q.evaluation === 'out_of_fold');
        const inference = data.predictions.filter((q) => q.evaluation === 'unlabelled_inference');

        expect(outOfFold).toHaveLength(160);
        expect(inference).toHaveLength(21);

        for (const q of outOfFold) {
          expect(q.observedYears).not.toBeNull();
          expect(q.estimatedYears).not.toBeNull();
          expect(q.residualYears).not.toBeNull();
          if (q.observedYears !== null && q.estimatedYears !== null && q.residualYears !== null) {
            const diff = q.observedYears - q.estimatedYears;
            expect(Math.abs(diff - q.residualYears)).toBeLessThan(1e-4);
          }
        }

        for (const q of inference) {
          expect(q.observedYears).toBeNull();
          expect(q.estimatedYears).not.toBeNull();
          expect(q.residualYears).toBeNull();
        }

        // Invariant 4: Model metric
        expect(data.modelMetrics).toHaveLength(1);
        const metric = data.modelMetrics[0];
        expect(metric.model).toBe('Fixed Ridge alpha=10');
        expect(metric.evaluation).toBe('out_of_fold');
        expect(metric.r2).toBeGreaterThan(0.75);
      }
    }
  });
});
