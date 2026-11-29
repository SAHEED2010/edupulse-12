import path from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  loadEducationData,
  formatIndicatorValue,
  getEntityByCode,
  getLatestObservation,
  getHistoricalObservations,
  getComparablePriorities,
  getCountryEntities,
} from '@/lib/data/loader';
import { EducationExportPayloadSchema } from '@/lib/validation/schemas';

const FIXTURES_DIR = path.join(__dirname, 'fixtures');
const VALID_FIXTURE = path.join(FIXTURES_DIR, 'valid-export.json');
const INVALID_FIXTURE = path.join(FIXTURES_DIR, 'invalid-export.json');
const NON_EXISTENT_FIXTURE = path.join(FIXTURES_DIR, 'does-not-exist.json');

describe('Data Integration Foundation & Loader (Isolated Fixtures)', () => {
  it('deterministically returns unavailable status when data file is not present', () => {
    const result = loadEducationData(NON_EXISTENT_FIXTURE);
    expect(result.status).toBe('unavailable');
    expect(result.data).toBeNull();
    expect(result.error).toContain('does-not-exist.json');
  });

  it('deterministically validates and loads a schema-compliant valid fixture', () => {
    const result = loadEducationData(VALID_FIXTURE);
    expect(result.status).toBe('ready');
    expect(result.data).not.toBeNull();
    expect(result.error).toBeNull();

    if (result.status === 'ready') {
      expect(result.data.schemaVersion).toBe('1.0.0');
      expect(result.data.entities).toHaveLength(2);
      expect(result.data.observations).toHaveLength(2);
      expect(result.data.priorities).toHaveLength(1);

      // Verify query helpers on loaded fixture
      const nga = getEntityByCode(result.data, 'NGA');
      expect(nga).toBeDefined();
      expect(nga?.name).toBe('Nigeria');

      const countries = getCountryEntities(result.data);
      expect(countries).toHaveLength(1);
      expect(countries[0].code).toBe('NGA');

      const latestLays = getLatestObservation(result.data, 'NGA', 'learning_adjusted_years');
      expect(latestLays).toBeDefined();
      expect(latestLays?.value).toBe(5.038);
      expect(latestLays?.year).toBe(2020);

      const history = getHistoricalObservations(result.data, 'NGA', 'learning_adjusted_years');
      expect(history).toHaveLength(1);

      const comparable = getComparablePriorities(result.data);
      expect(comparable).toHaveLength(1);
      expect(comparable[0].status).toBe('comparable');
    }
  });

  it('deterministically catches schema violations and returns invalid status', () => {
    const result = loadEducationData(INVALID_FIXTURE);
    expect(result.status).toBe('invalid');
    expect(result.data).toBeNull();
    expect(result.error).toContain('Data contract schema validation failed');
  });

  it('strictly rejects payloads with additional unexpected properties (.strict() matching additionalProperties: false)', () => {
    const payloadWithExtra = {
      schemaVersion: '1.0.0',
      methodologyVersion: 'test-v1',
      sources: [],
      entities: [],
      observations: [],
      priorities: [],
      modelMetrics: [],
      predictions: [],
      unauthorizedField: 'should be rejected',
    };

    const parseResult = EducationExportPayloadSchema.safeParse(payloadWithExtra);
    expect(parseResult.success).toBe(false);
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
});
