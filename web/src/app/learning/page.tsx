import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { loadEducationData } from '@/lib/data/loader';

export default function LearningPage() {
  const dataStatus = loadEducationData();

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
            <CardTitle>Screen Specification (Awaiting Stitch Design Approval)</CardTitle>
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
