import { z } from 'zod';

/**
 * Strict Zod validation schemas matching contracts/education-export.schema.json (Draft 2020-12, Version 1.0.0).
 * Every object enforces .strict() to mirror JSON Schema "additionalProperties": false.
 */

export const LicenceStatusSchema = z.enum(['verified', 'pending', 'restricted']);

export const SourceSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1),
    url: z.string().min(1),
    licenceStatus: LicenceStatusSchema,
  })
  .strict();

export const EntityTypeSchema = z.enum([
  'country_or_territory',
  'aggregate',
  'unclassified',
]);

export const EntitySchema = z
  .object({
    code: z.string().min(1),
    name: z.string().min(1),
    entityType: EntityTypeSchema,
  })
  .strict();

export const IndicatorIdSchema = z.enum([
  'learning_adjusted_years',
  'no_formal_edu_pct',
  'some_formal_edu_pct',
  'oos_total_count',
  'oos_male_count',
  'oos_female_count',
  'oos_female_share_pct',
  'primary_ner_female',
  'primary_ner_male',
  'primary_gender_gap_pp',
  'secondary_ner_female',
  'secondary_ner_male',
  'secondary_gender_gap_pp',
  'tertiary_ger_female',
  'tertiary_ger_male',
  'tertiary_gender_gap_pp',
]);

export const IndicatorUnitSchema = z.enum([
  'years',
  'percent',
  'persons',
  'percentage_points',
]);

export const ObservationKindSchema = z.enum(['observed', 'predicted', 'scenario']);

export const ObservationSchema = z
  .object({
    entityCode: z.string().min(1),
    indicator: IndicatorIdSchema,
    year: z.number().int().nullable(),
    value: z.number().nullable(),
    unit: IndicatorUnitSchema,
    sourceId: z.string().min(1),
    kind: ObservationKindSchema,
  })
  .strict();

export const PriorityStatusSchema = z.enum([
  'comparable',
  'provisional',
  'unavailable',
]);

export const PriorityComponentsSchema = z
  .object({
    learning_deficit_norm: z.number().min(0).max(1).nullable(),
    no_formal_edu_norm: z.number().min(0).max(1).nullable(),
    oos_burden_norm: z.number().min(0).max(1).nullable(),
  })
  .strict();

export const PrioritySchema = z
  .object({
    entityCode: z.string().min(1),
    score: z.number().min(0).max(100).nullable(),
    tier: z.string().nullable(),
    available: z.number().int().min(0),
    required: z.number().int().min(0),
    status: PriorityStatusSchema,
    components: PriorityComponentsSchema,
  })
  .strict();

export const ModelEvaluationSchema = z.enum([
  'reported_cv',
  'out_of_fold',
  'in_sample',
  'unlabelled_inference',
]);

export const ModelMetricSchema = z
  .object({
    model: z.string().min(1),
    r2: z.number().nullable(),
    maeYears: z.number().nullable(),
    rmseYears: z.number().nullable(),
    evaluation: ModelEvaluationSchema,
  })
  .strict();

export const PredictionEvaluationSchema = z.enum([
  'in_sample',
  'out_of_fold',
  'unlabelled_inference',
]);

export const PredictionSchema = z
  .object({
    entityCode: z.string().min(1),
    observedYears: z.number().nullable(),
    observedYear: z.number().int().nullable(),
    estimatedYears: z.number().nullable(),
    evaluation: PredictionEvaluationSchema,
    residualYears: z.number().nullable(),
  })
  .strict();

export const EducationExportPayloadSchema = z
  .object({
    schemaVersion: z.literal('1.0.0'),
    methodologyVersion: z.string().min(1),
    sources: z.array(SourceSchema),
    entities: z.array(EntitySchema),
    observations: z.array(ObservationSchema),
    priorities: z.array(PrioritySchema),
    modelMetrics: z.array(ModelMetricSchema),
    predictions: z.array(PredictionSchema),
  })
  .strict();

export type ValidatedEducationExport = z.infer<typeof EducationExportPayloadSchema>;
