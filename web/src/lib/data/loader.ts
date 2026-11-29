import fs from 'node:fs';
import path from 'node:path';
import type {
  EducationExportPayload,
  DataLoadResult,
  Entity,
  Observation,
  IndicatorId,
  ObservationKind,
  Priority,
} from '@/types/data-contract';
import { EducationExportPayloadSchema } from '@/lib/validation/schemas';

/**
 * Loads and validates education-export.json from the generated data directory (or an explicit path).
 * If unavailable, returns an explicit 'unavailable' result instead of fabricating synthetic data.
 */
export function loadEducationData(overridePath?: string): DataLoadResult {
  const dataPath =
    overridePath ??
    path.join(
      process.cwd(),
      'src',
      'data',
      'generated',
      'education-export.json'
    );

  if (!fs.existsSync(dataPath)) {
    return {
      status: 'unavailable',
      data: null,
      error: `Generated analytical data file (${path.basename(
        dataPath
      )}) is not present. Run "pnpm run data:export:v2" from web/ to export validated data.`,
    };
  }

  try {
    const rawContent = fs.readFileSync(dataPath, 'utf-8');
    const parsedJson = JSON.parse(rawContent);

    const validationResult = EducationExportPayloadSchema.safeParse(parsedJson);

    if (!validationResult.success) {
      const issueSummary = validationResult.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; ');
      return {
        status: 'invalid',
        data: null,
        error: `Data contract schema validation failed: ${issueSummary}`,
      };
    }

    validateResearchIntegrity(validationResult.data as EducationExportPayload);
    return {
      status: 'ready',
      data: validationResult.data as EducationExportPayload,
      error: null,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      status: 'invalid',
      data: null,
      error: `Failed to read or parse education-export.json: ${message}`,
    };
  }
}

/**
 * Finds an entity by its unique entity code (e.g., 'NGA', 'OWID_WRL').
 */
export function getEntityByCode(
  data: EducationExportPayload,
  code: string
): Entity | undefined {
  return data.entities.find((e) => e.code.toUpperCase() === code.toUpperCase());
}

/**
 * Returns only sovereign country/territory entities, excluding regional/global aggregates.
 */
export function getCountryEntities(data: EducationExportPayload): Entity[] {
  return data.entities.filter((e) => e.entityType === 'country_or_territory');
}

/**
 * Returns regional and global aggregate entities.
 */
export function getAggregateEntities(data: EducationExportPayload): Entity[] {
  return data.entities.filter((e) => e.entityType === 'aggregate');
}

/**
 * Returns observations for an entity code, explicitly filtering for observed historical data by default.
 */
export function getObservationsForEntity(
  data: EducationExportPayload,
  entityCode: string,
  kind: ObservationKind = 'observed'
): Observation[] {
  return data.observations.filter(
    (obs) =>
      obs.entityCode.toUpperCase() === entityCode.toUpperCase() &&
      obs.kind === kind
  );
}

/**
 * Retrieves the latest non-null observation for a specific indicator.
 * Guardrail: Retains the actual historical observation year; does NOT assume contemporaneous dates.
 * Explicitly filters for kind === 'observed' by default.
 */
export function getLatestObservation(
  data: EducationExportPayload,
  entityCode: string,
  indicator: IndicatorId,
  kind: ObservationKind = 'observed'
): Observation | undefined {
  const matching = data.observations.filter(
    (obs) =>
      obs.entityCode.toUpperCase() === entityCode.toUpperCase() &&
      obs.indicator === indicator &&
      obs.value !== null &&
      obs.kind === kind
  );

  if (matching.length === 0) return undefined;

  // Sort descending by year, treating null years as oldest
  return matching.sort((a, b) => (b.year ?? 0) - (a.year ?? 0))[0];
}

/**
 * Retrieves historical observations for a specific entity and indicator, sorted chronologically.
 * Explicitly filters for kind === 'observed' by default.
 */
export function getHistoricalObservations(
  data: EducationExportPayload,
  entityCode: string,
  indicator: IndicatorId,
  kind: ObservationKind = 'observed'
): Observation[] {
  return data.observations
    .filter(
      (obs) =>
        obs.entityCode.toUpperCase() === entityCode.toUpperCase() &&
        obs.indicator === indicator &&
        obs.kind === kind
    )
    .sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
}

/**
 * Returns comparable priority assessments (all 3 legacy components present).
 * Non-negotiable: Never compare provisional against complete cohorts directly.
 */
export function getComparablePriorities(data: EducationExportPayload): Priority[] {
  return data.priorities.filter((p) => p.status === 'comparable');
}

/**
 * Returns provisional priority assessments (<3 components present, but >0).
 */
export function getProvisionalPriorities(data: EducationExportPayload): Priority[] {
  return data.priorities.filter((p) => p.status === 'provisional');
}

/**
 * Returns unavailable priority assessments (0 components present).
 */
export function getUnavailablePriorities(data: EducationExportPayload): Priority[] {
  return data.priorities.filter((p) => p.status === 'unavailable');
}

export { formatIndicatorValue, type FormattedValue } from './formatters';

export function validateResearchIntegrity(data: EducationExportPayload): void {
  if (data.methodologyVersion !== 'research-v2-candidate') throw new Error('Generate the revised A03 export first.');
  const unique = (keys: string[], label: string) => {
    if (new Set(keys).size !== keys.length) throw new Error('Duplicate ' + label);
  };
  unique(data.entities.map(e => e.code.toUpperCase()), 'entity');
  unique(data.sources.map(s => s.id), 'source');
  unique(data.priorities.map(p => p.entityCode), 'priority');
  unique(data.predictions.map(p => p.entityCode), 'prediction');
  const entities = new Set(data.entities.map(e => e.code));
  const countries = new Set(data.entities.filter(e => e.entityType === 'country_or_territory').map(e => e.code));
  const sources = new Set(data.sources.map(s => s.id));
  for (const o of data.observations) {
    if (!entities.has(o.entityCode) || !sources.has(o.sourceId)) throw new Error('Unknown observation reference');
  }
  for (const p of data.priorities) {
    const n = Object.values(p.components).filter(v => v !== null).length;
    const status = n === 3 ? 'comparable' : n === 0 ? 'unavailable' : 'provisional';
    if (!countries.has(p.entityCode) || p.required !== 3 || p.available !== n || p.status !== status || (p.score !== null) !== (n === 3) || (n !== 3 && p.tier !== null)) throw new Error('Invalid priority assessment');
  }
  for (const p of data.predictions) {
    if (!countries.has(p.entityCode) || p.estimatedYears === null) throw new Error('Invalid prediction');
    if (p.evaluation === 'out_of_fold') {
      if (p.observedYears === null || p.residualYears === null || Math.abs(p.observedYears-p.estimatedYears-p.residualYears)>1e-9) throw new Error('Invalid residual');
    } else if (p.residualYears !== null || (p.evaluation === 'unlabelled_inference' && (p.observedYears !== null || p.observedYear !== null))) throw new Error('Invalid prediction evaluation');
  }
}
