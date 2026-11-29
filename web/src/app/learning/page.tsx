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
              Learning-Adjusted Years of Schooling (LAYS) modeling, reported cross-validation benchmarks, and research guardrails.
            </p>
          </div>

          <DataStatusBanner statusResult={dataStatus} />

          <Card>
            <CardHeader>
              <CardTitle>Screen Specification (Awaiting Synchronized Data)</CardTitle>
              <CardDescription>
                Per docs/STITCH.md and docs/REQUIREMENTS.md (R05 P0):
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-secondary-ink leading-relaxed">
              <p>
                Displays observed and estimated LAYS separately. Reported cross-validation metrics (Random Forest tuned R&sup2; .744, MAE 1.005, RMSE 1.264) are presented with transparent methodological context.
              </p>
              <p className="font-medium text-charcoal">
                Guardrail: Model R&sup2; is an explained variance metric, not accuracy. Residuals are observed minus estimated values, not measures of resource inefficiency or waste.
              </p>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }

  const { data } = dataStatus;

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
            Supervised modeling of Learning-Adjusted Years of Schooling across reporting entities, featuring reported 5-fold cross-validation performance and transparent residual guardrails.
          </p>
        </div>

        {/* Model Evaluation Metric Cards */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-secondary-ink">
              Model Performance Benchmarks (Reported Cross-Validation)
            </h2>
            <span className="text-xs font-mono text-secondary-ink">
              5-fold cross-validation on labelled set
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.modelMetrics.map((metric) => (
              <Card
                key={metric.model}
                className={
                  metric.model.includes('Random Forest')
                    ? 'border-forest bg-[#F7FAF8]'
                    : 'border-whisper-rule'
                }
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold text-charcoal">
                      {metric.model}
                    </CardTitle>
                    {metric.model.includes('Random Forest') && (
                      <Badge variant="complete">Selected Baseline</Badge>
                    )}
                  </div>
                  <CardDescription className="text-xs">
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
            ))}
          </div>
        </div>

        {/* Critical Methodological Guardrail */}
        <Card className="border-[#FCD34D] bg-[#FFFDF5]">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-status-caution shrink-0" />
              <CardTitle className="text-sm font-semibold text-charcoal">
                Essential Research Interpretation Guardrails
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-secondary-ink leading-relaxed">
            <p>
              <strong className="text-charcoal font-medium">1. R&sup2; is Explained Variance, Not Accuracy: </strong>
              The reported R&sup2; of 0.744 indicates that approximately 74.4% of variance in Learning-Adjusted Years across countries is captured by baseline educational features under cross-validation. It must not be cited as &ldquo;74% prediction accuracy&rdquo;.
            </p>
            <p>
              <strong className="text-charcoal font-medium">2. Model Residuals Are Not Administrative Waste: </strong>
              Residuals represent the mathematical difference between observed LAYS and model estimates (observed minus estimated). Discrepancies may arise from unique pedagogical structures, regional testing calibration, unmeasured contextual variables, or data latency. Residuals must <strong className="text-charcoal">never</strong> be framed as wasted funds or governance inefficiency.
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
              Observed versus model-predicted Learning-Adjusted Years across 188 country evaluations.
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
