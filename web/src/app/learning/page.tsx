import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { DataClassificationBadge } from '@/components/common/DataClassificationBadge';
import { loadEducationData } from '@/lib/data/loader';
import { LearningClient } from '@/features/learning/LearningClient';
import { ShieldAlert } from 'lucide-react';

export default function LearningPage() {
  const dataStatus = loadEducationData();

  if (dataStatus.status !== 'ready' || !dataStatus.data) {
    return (
      <AppShell>
        <div className="space-y-8 max-w-4xl">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-charcoal">
              Learning Intelligence & Model Insights
            </h1>
            <p className="text-sm text-secondary-ink mt-1">
              Learning-Adjusted Years of Schooling (LAYS) modeling, validated model evaluation benchmarks, and research guardrails.
            </p>
          </div>

          <DataStatusBanner statusResult={dataStatus} />

          <Card>
            <CardHeader>
              <CardTitle>Learning Intelligence Offline Notice</CardTitle>
              <CardDescription>
                Supervised predictive models and country-level estimates are temporarily unavailable.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-secondary-ink leading-relaxed">
              <p>
                The Learning Intelligence module estimates Learning-Adjusted Years of Schooling (LAYS) using supervised machine learning models with strictly isolated out-of-fold and cross-validation evaluations.
              </p>
              <p>
                Please ensure the validated research export is generated and placed in the application data directory.
              </p>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  const { data } = dataStatus;

  // Dynamically identify the baseline / primary evaluation metric
  const primaryMetric =
    data.modelMetrics.find((m) => m.model.toLowerCase().includes('random forest') || m.model.toLowerCase().includes('tuned')) ??
    data.modelMetrics[0];

  const primaryR2Text =
    primaryMetric?.r2 !== null && primaryMetric?.r2 !== undefined
      ? `${(primaryMetric.r2 * 100).toFixed(1)}%`
      : 'the measured portion';

  return (
    <AppShell>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono uppercase tracking-wider text-secondary-ink">
              Machine Learning Pipeline
            </span>
            <DataClassificationBadge kind="predicted" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal">
            Learning Outcomes & LAYS Estimation
          </h1>
          <p className="text-sm text-secondary-ink mt-1 max-w-3xl">
            Supervised modeling of Learning-Adjusted Years of Schooling across reporting entities, featuring empirical validation benchmarks and transparent residual guardrails.
          </p>
        </div>

        {/* Model Evaluation Metric Cards */}
        {data.modelMetrics.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-secondary-ink">
                Model Performance Benchmarks ({primaryMetric?.evaluation ? primaryMetric.evaluation.replace(/_/g, ' ') : 'Empirical Evaluation'})
              </h2>
              <span className="text-xs font-mono text-secondary-ink">
                {data.modelMetrics.length} {data.modelMetrics.length === 1 ? 'model evaluated' : 'models evaluated'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.modelMetrics.map((metric) => {
                const isSelected = metric.model === primaryMetric?.model;
                return (
                  <Card
                    key={metric.model}
                    className={isSelected ? 'border-forest bg-[#F7FAF8]' : 'border-whisper-rule'}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-semibold text-charcoal">
                          {metric.model}
                        </CardTitle>
                        {isSelected && (
                          <Badge variant="complete">Selected Baseline</Badge>
                        )}
                      </div>
                      <CardDescription className="text-xs capitalize">
                        Evaluation: {metric.evaluation.replace(/_/g, ' ')}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2 text-xs">
                      <div className="flex items-center justify-between border-b border-whisper-rule pb-1.5">
                        <span className="text-secondary-ink">Explained Variance (R&sup2;)</span>
                        <span className="font-mono font-bold text-charcoal">
                          {metric.r2 !== null ? metric.r2.toFixed(3) : '—'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-b border-whisper-rule pb-1.5">
                        <span className="text-secondary-ink">Mean Absolute Error (MAE)</span>
                        <span className="font-mono font-medium text-charcoal">
                          {metric.maeYears !== null ? `${metric.maeYears.toFixed(3)} yrs` : '—'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-secondary-ink">Root Mean Squared Error (RMSE)</span>
                        <span className="font-mono font-medium text-charcoal">
                          {metric.rmseYears !== null ? `${metric.rmseYears.toFixed(3)} yrs` : '—'}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Critical Methodological Guardrail */}
        <Card className="border-[#FCD34D] bg-[#FFFDF5]">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-status-caution shrink-0" aria-hidden="true" />
              <CardTitle className="text-sm font-semibold text-charcoal">
                Essential Research Interpretation Guardrails
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-secondary-ink leading-relaxed">
            <p>
              <strong className="text-charcoal font-medium">1. R&sup2; is Explained Variance, Not Accuracy: </strong>
              The reported R&sup2; of {primaryMetric?.r2 !== null && primaryMetric?.r2 !== undefined ? primaryMetric.r2.toFixed(3) : '—'} indicates that approximately {primaryR2Text} of variance in Learning-Adjusted Years across countries is captured by baseline educational features under model evaluation. It must not be cited as &ldquo;prediction accuracy&rdquo;.
            </p>
            <p>
              <strong className="text-charcoal font-medium">2. Model Residuals Are Not Administrative Waste: </strong>
              Residuals represent the mathematical difference between observed LAYS and model estimates (observed minus estimated). Discrepancies arise from unique pedagogical structures, local testing calibration, unmeasured contextual variables, or data latency. Residuals must <strong className="text-charcoal">never</strong> be framed as wasted funds or governance inefficiency.
            </p>
          </CardContent>
        </Card>

        {/* Interactive Country Predictions Explorer */}
        <div className="space-y-3">
          <div>
            <h2 className="text-base font-semibold text-charcoal">
              Country-Level LAYS Estimates & Residuals
            </h2>
            <p className="text-xs text-secondary-ink">
              Observed versus model-predicted Learning-Adjusted Years across {data.predictions.length} country evaluations.
            </p>
          </div>

          <LearningClient
            predictions={data.predictions}
            entities={data.entities}
            modelMetrics={data.modelMetrics}
          />
        </div>
      </div>
    </AppShell>
  );
}
