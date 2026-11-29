import { describe, it, expect } from 'vitest';
import {
  loadEducationData,
  formatIndicatorValue,
} from '@/lib/data/loader';
import { EducationExportPayloadSchema } from '@/lib/validation/schemas';

describe('Data Integration Foundation & Loader', () => {
  it('returns unavailable status when education-export.json is not present', () => {
    const result = loadEducationData();
    // Since we do not commit generated data, loadEducationData should return unavailable
    expect(result.status).toBe('unavailable');
    expect(result.data).toBeNull();
    expect(result.error).toContain('education-export.json');
  });

  it('formats missing data strictly as unavailable dash and never as zero', () => {
    const missingNull = formatIndicatorValue(null, 'percent');
    expect(missingNull.display).toBe('—');
    expect(missingNull.accessibleLabel).toBe('Data not available');
    expect(missingNull.display).not.toBe('0');
    expect(missingNull.display).not.toBe('0%');

    const missingUndefined = formatIndicatorValue(undefined, 'persons');
    expect(missingUndefined.display).toBe('—');
    expect(missingUndefined.accessibleLabel).toBe('Data not available');
  });

  it('formats indicator values with correct units and accessible labels', () => {
    const persons = formatIndicatorValue(1234567, 'persons');
    expect(persons.display).toBe('1,234,567');
    expect(persons.accessibleLabel).toBe('1,234,567 persons');

    const percent = formatIndicatorValue(42.56, 'percent', 1);
    expect(percent.display).toBe('42.6%');
    expect(percent.accessibleLabel).toBe('42.6 percent');

    const gapPositive = formatIndicatorValue(3.4, 'percentage_points', 1);
    expect(gapPositive.display).toBe('+3.4 pp');
    expect(gapPositive.accessibleLabel).toBe('+3.4 percentage points');

    const gapNegative = formatIndicatorValue(-2.1, 'percentage_points', 1);
    expect(gapNegative.display).toBe('-2.1 pp');
    expect(gapNegative.accessibleLabel).toBe('-2.1 percentage points');

    const years = formatIndicatorValue(7.813, 'years', 2);
    expect(years.display).toBe('7.81 yrs');
    expect(years.accessibleLabel).toBe('7.81 years');
  });

  it('validates a schema-compliant mock payload using Zod', () => {
    const validMock = {
      schemaVersion: '1.0.0',
      methodologyVersion: 'test-v1',
      sources: [
        {
          id: 'basic',
          title: 'Basic Education Dataset',
          url: 'analytics/02_Cleaned_Data/basic.csv',
          licenceStatus: 'verified',
        },
      ],
      entities: [
        {
          code: 'NGA',
          name: 'Nigeria',
          entityType: 'country_or_territory',
        },
        {
          code: 'OWID_WRL',
          name: 'World',
          entityType: 'aggregate',
        },
      ],
      observations: [
        {
          entityCode: 'NGA',
          indicator: 'learning_adjusted_years',
          year: 2020,
          value: 5.038,
          unit: 'years',
          sourceId: 'basic',
          kind: 'observed',
        },
      ],
      priorities: [
        {
          entityCode: 'NGA',
          score: 65.5,
          tier: 'high',
          available: 3,
          required: 3,
          status: 'comparable',
          components: {
            learning_deficit_norm: 0.75,
            no_formal_edu_norm: 0.23,
            oos_burden_norm: 0.6,
          },
        },
      ],
      modelMetrics: [
        {
          model: 'RandomForest',
          r2: 0.744,
          maeYears: 1.005,
          rmseYears: 1.264,
          evaluation: 'reported_cv',
        },
      ],
      predictions: [
        {
          entityCode: 'NGA',
          observedYears: 5.038,
          observedYear: 2020,
          estimatedYears: 5.12,
          evaluation: 'in_sample',
          residualYears: null,
        },
      ],
    };

    const parseResult = EducationExportPayloadSchema.safeParse(validMock);
    expect(parseResult.success).toBe(true);
  });

  it('rejects an invalid payload with mismatched schema version or negative score', () => {
    const invalidMock = {
      schemaVersion: '2.0.0', // Schema version must be 1.0.0
      methodologyVersion: 'test-v1',
      sources: [],
      entities: [],
      observations: [],
      priorities: [],
      modelMetrics: [],
      predictions: [],
    };

    const parseResult = EducationExportPayloadSchema.safeParse(invalidMock);
    expect(parseResult.success).toBe(false);
  });
});
