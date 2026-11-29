import path from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  loadEducationData,
  formatIndicatorValue,
  getEntityByCode,
  getObservationsForEntity,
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

  it('explicitly filters observations by kind === "observed" and excludes non-observed records', () => {
    // Construct test payload with mixed kinds: observed, predicted, scenario
    const mockData = {
      schemaVersion: '1.0.0' as const,
      methodologyVersion: 'test-v1',
      sources: [{ id: 's1', title: 'Source 1', url: 'http://test', licenceStatus: 'verified' as const }],
      entities: [{ code: 'NGA', name: 'Nigeria', entityType: 'country_or_territory' as const }],
      observations: [
        {
          entityCode: 'NGA',
          indicator: 'learning_adjusted_years' as const,
          year: 2018,
          value: 4.8,
          unit: 'years' as const,
          sourceId: 's1',
          kind: 'observed' as const,
        },
        {
          entityCode: 'NGA',
          indicator: 'learning_adjusted_years' as const,
          year: 2020,
          value: 5.038,
          unit: 'years' as const,
          sourceId: 's1',
          kind: 'observed' as const,
        },
        {
          entityCode: 'NGA',
          indicator: 'learning_adjusted_years' as const,
          year: 2025,
          value: 6.2,
          unit: 'years' as const,
          sourceId: 's1',
          kind: 'predicted' as const, // Model prediction, not observed
        },
        {
          entityCode: 'NGA',
          indicator: 'learning_adjusted_years' as const,
          year: 2030,
          value: 7.0,
          unit: 'years' as const,
          sourceId: 's1',
          kind: 'scenario' as const, // Scenario simulation, not observed
        },
      ],
      priorities: [],
      modelMetrics: [],
      predictions: [],
    };

    // getObservationsForEntity defaults to kind === 'observed'
    const observedObs = getObservationsForEntity(mockData, 'NGA');
    expect(observedObs).toHaveLength(2);
    expect(observedObs.every((o) => o.kind === 'observed')).toBe(true);

    // getLatestObservation defaults to kind === 'observed'
    const latestObs = getLatestObservation(mockData, 'NGA', 'learning_adjusted_years');
    expect(latestObs).toBeDefined();
    expect(latestObs?.kind).toBe('observed');
    expect(latestObs?.year).toBe(2020);
    expect(latestObs?.value).toBe(5.038); // Not 6.2 or 7.0

    // getHistoricalObservations defaults to kind === 'observed'
    const history = getHistoricalObservations(mockData, 'NGA', 'learning_adjusted_years');
    expect(history).toHaveLength(2);
    expect(history.map((h) => h.year)).toEqual([2018, 2020]);
  });

  it('correctly handles A03 candidate research exports with provisional and unavailable assessments', () => {
    const a03CandidatePayload = {
      schemaVersion: '1.0.0' as const,
      methodologyVersion: '2026.03-research-v2',
      sources: [
        { id: 'owid_lays', title: 'LAYS', url: 'http://test', licenceStatus: 'verified' as const },
      ],
      entities: [
        { code: 'NER', name: 'Niger', entityType: 'country_or_territory' as const },
        { code: 'AFG', name: 'Afghanistan', entityType: 'country_or_territory' as const },
        { code: 'AND', name: 'Andorra', entityType: 'country_or_territory' as const },
      ],
      observations: [
        {
          entityCode: 'NER',
          indicator: 'learning_adjusted_years' as const,
          year: 2020,
          value: 2.8,
          unit: 'years' as const,
          sourceId: 'owid_lays',
          kind: 'observed' as const,
        },
      ],
      priorities: [
        {
          entityCode: 'NER',
          score: 82.4,
          tier: 'Critical Priority',
          available: 3,
          required: 3,
          status: 'comparable' as const,
          components: {
            learning_deficit_norm: 0.8,
            no_formal_edu_norm: 0.75,
            oos_burden_norm: 0.9,
          },
        },
        {
          entityCode: 'AFG',
          score: null, // Provisional: null score
          tier: null, // Provisional: null tier
          available: 2,
          required: 3,
          status: 'provisional' as const,
          components: {
            learning_deficit_norm: 0.7,
            no_formal_edu_norm: null,
            oos_burden_norm: 0.85,
          },
        },
        {
          entityCode: 'AND',
          score: null,
          tier: null,
          available: 0,
          required: 3,
          status: 'unavailable' as const,
          components: {
            learning_deficit_norm: null,
            no_formal_edu_norm: null,
            oos_burden_norm: null,
          },
        },
      ],
      modelMetrics: [
        {
          model: 'RandomForestRegressor (Tuned)',
          r2: 0.744,
          maeYears: 1.005,
          rmseYears: 1.264,
          evaluation: 'out_of_fold' as const,
        },
      ],
      predictions: [
        {
          entityCode: 'NER',
          observedYears: 2.8,
          observedYear: 2020,
          estimatedYears: 3.1,
          evaluation: 'out_of_fold' as const,
          residualYears: -0.3,
        },
        {
          entityCode: 'AND',
          observedYears: null,
          observedYear: null,
          estimatedYears: 8.5,
          evaluation: 'unlabelled_inference' as const,
          residualYears: null,
        },
      ],
    };

    const parseResult = EducationExportPayloadSchema.safeParse(a03CandidatePayload);
    expect(parseResult.success).toBe(true);

    if (parseResult.success) {
      const data = parseResult.data;
      expect(data.priorities).toHaveLength(3);
      expect(data.priorities[0].status).toBe('comparable');
      expect(data.priorities[1].status).toBe('provisional');
      expect(data.priorities[1].score).toBeNull();
      expect(data.priorities[1].tier).toBeNull();
      expect(data.priorities[2].status).toBe('unavailable');
      expect(data.modelMetrics[0].evaluation).toBe('out_of_fold');
      expect(data.predictions[0].evaluation).toBe('out_of_fold');
      expect(data.predictions[1].evaluation).toBe('unlabelled_inference');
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
