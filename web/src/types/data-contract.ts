/**
 * EduPulse 12 Data Contract Types
 * Conforms to contracts/education-export.schema.json (Schema v1.0.0)
 */

export type LicenceStatus = 'verified' | 'pending' | 'restricted';

export interface Source {
  id: string;
  title: string;
  url: string;
  licenceStatus: LicenceStatus;
}

export type EntityType = 'country_or_territory' | 'aggregate' | 'unclassified';

export interface Entity {
  code: string;
  name: string;
  entityType: EntityType;
}

export type IndicatorId =
  | 'learning_adjusted_years'
  | 'no_formal_edu_pct'
  | 'some_formal_edu_pct'
  | 'oos_total_count'
  | 'oos_male_count'
  | 'oos_female_count'
  | 'oos_female_share_pct'
  | 'primary_ner_female'
  | 'primary_ner_male'
  | 'primary_gender_gap_pp'
  | 'secondary_ner_female'
  | 'secondary_ner_male'
  | 'secondary_gender_gap_pp'
  | 'tertiary_ger_female'
  | 'tertiary_ger_male'
  | 'tertiary_gender_gap_pp';

export type IndicatorUnit = 'years' | 'percent' | 'persons' | 'percentage_points';

export type ObservationKind = 'observed' | 'predicted' | 'scenario';

export interface Observation {
  entityCode: string;
  indicator: IndicatorId;
  year: number | null;
  value: number | null;
  unit: IndicatorUnit;
  sourceId: string;
  kind: ObservationKind;
}

export type PriorityStatus = 'comparable' | 'provisional' | 'unavailable';

export interface PriorityComponents {
  learning_deficit_norm: number | null;
  no_formal_edu_norm: number | null;
  oos_burden_norm: number | null;
}

export interface Priority {
  entityCode: string;
  score: number | null;
  tier: string | null;
  available: number;
  required: number;
  status: PriorityStatus;
  components: PriorityComponents;
}

export type ModelEvaluation =
  | 'reported_cv'
  | 'out_of_fold'
  | 'in_sample'
  | 'unlabelled_inference';

export interface ModelMetric {
  model: string;
  r2: number | null;
  maeYears: number | null;
  rmseYears: number | null;
  evaluation: ModelEvaluation;
}

export type PredictionEvaluation =
  | 'in_sample'
  | 'out_of_fold'
  | 'unlabelled_inference';

export interface Prediction {
  entityCode: string;
  observedYears: number | null;
  observedYear: number | null;
  estimatedYears: number | null;
  evaluation: PredictionEvaluation;
  residualYears: number | null;
}

export interface EducationExportPayload {
  schemaVersion: '1.0.0';
  methodologyVersion: string;
  sources: Source[];
  entities: Entity[];
  observations: Observation[];
  priorities: Priority[];
  modelMetrics: ModelMetric[];
  predictions: Prediction[];
}

export type DataLoadResult =
  | {
      status: 'ready';
      data: EducationExportPayload;
      error: null;
    }
  | {
      status: 'unavailable';
      data: null;
      error: string;
    }
  | {
      status: 'invalid';
      data: null;
      error: string;
    };
