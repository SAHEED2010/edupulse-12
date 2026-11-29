import fs from 'node:fs';
import path from 'node:path';
import type {
  EducationExportPayload,
  DataLoadResult,
  Entity,
  Observation,
  IndicatorId,
  Priority,
} from '@/types/data-contract';
import { EducationExportPayloadSchema } from '@/lib/validation/schemas';

/**
 * Loads and validates education-export.json from the generated data directory.
 * If unavailable, returns an explicit 'unavailable' result instead of fabricating synthetic data.
 */
export function loadEducationData(): DataLoadResult {
  const dataPath = path.join(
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
      error:
        'Generated analytical data file (education-export.json) is not present. Run "python analytics/04_export_web_data.py" to export validated data.',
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
        error: `Data export schema validation failed: ${issueSummary}`,
      };
    }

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
 * Returns all observations for an entity code.
 */
export function getObservationsForEntity(
  data: EducationExportPayload,
  entityCode: string
): Observation[] {
  return data.observations.filter(
    (obs) => obs.entityCode.toUpperCase() === entityCode.toUpperCase()
  );
}

/**
 * Retrieves the latest non-null observation for a specific indicator.
 * Guardrail: Retains the actual historical observation year; does NOT assume contemporaneous dates.
 */
export function getLatestObservation(
  data: EducationExportPayload,
  entityCode: string,
  indicator: IndicatorId
): Observation | undefined {
  const matching = data.observations.filter(
    (obs) =>
      obs.entityCode.toUpperCase() === entityCode.toUpperCase() &&
      obs.indicator === indicator &&
      obs.value !== null
  );

  if (matching.length === 0) return undefined;

  // Sort descending by year, treating null years as oldest
  return matching.sort((a, b) => (b.year ?? 0) - (a.year ?? 0))[0];
}

/**
 * Retrieves historical observations for a specific entity and indicator, sorted chronologically.
 */
export function getHistoricalObservations(
  data: EducationExportPayload,
  entityCode: string,
  indicator: IndicatorId
): Observation[] {
  return data.observations
    .filter(
      (obs) =>
        obs.entityCode.toUpperCase() === entityCode.toUpperCase() &&
        obs.indicator === indicator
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
 * Returns provisional priority assessments (<3 components present).
 */
export function getProvisionalPriorities(data: EducationExportPayload): Priority[] {
  return data.priorities.filter((p) => p.status === 'provisional');
}

/**
 * Accessible formatter for values.
 * Non-negotiable: Missing data is strictly represented as unavailable ('—'), never zero!
 */
export function formatIndicatorValue(
  value: number | null | undefined,
  unit: string,
  decimals = 1
): { display: string; accessibleLabel: string } {
  if (value === null || value === undefined) {
    return {
      display: '—',
      accessibleLabel: 'Data not available',
    };
  }

  if (unit === 'persons') {
    const formatted = Math.round(value).toLocaleString();
    return {
      display: formatted,
      accessibleLabel: `${formatted} persons`,
    };
  }

  if (unit === 'percent') {
    const formatted = value.toFixed(decimals);
    return {
      display: `${formatted}%`,
      accessibleLabel: `${formatted} percent`,
    };
  }

  if (unit === 'percentage_points') {
    const formatted = (value > 0 ? `+${value.toFixed(decimals)}` : value.toFixed(decimals));
    return {
      display: `${formatted} pp`,
      accessibleLabel: `${formatted} percentage points`,
    };
  }

  if (unit === 'years') {
    const formatted = value.toFixed(decimals);
    return {
      display: `${formatted} yrs`,
      accessibleLabel: `${formatted} years`,
    };
  }

  return {
    display: value.toFixed(decimals),
    accessibleLabel: `${value.toFixed(decimals)} ${unit}`,
  };
}
