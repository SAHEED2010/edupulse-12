import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function MethodologyPage() {
  return (
    <AppShell>
      <div className="space-y-8 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-charcoal">
            Research Methodology & Platform Transparency
          </h1>
          <p className="text-sm text-secondary-ink mt-1">
            Data sources, indicator definitions, mathematical formulations, and research boundaries.
          </p>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Data Sources & Provenance</CardTitle>
              <CardDescription>
                Offline educational datasets prepared by the analytical pipeline:
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-secondary-ink leading-relaxed">
              <p>
                Our analytical pipeline processes four primary cleaned datasets covering 2015–2020 across 205 entities (204 sovereign nations/territories and 1 world aggregate):
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong className="text-charcoal">Basic Education Share:</strong> No formal schooling and some formal schooling percentages.</li>
                <li><strong className="text-charcoal">Learning-Adjusted Years of Schooling (LAYS):</strong> Harmonized learning quality and quantity metric.</li>
                <li><strong className="text-charcoal">Out-of-School Children:</strong> Gender-disaggregated counts and female share.</li>
                <li><strong className="text-charcoal">Gender Education Gap:</strong> Net and gross enrollment ratios across primary, secondary, and tertiary tiers.</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Analytical Non-Negotiables & Guardrails</CardTitle>
              <CardDescription>
                Strict scientific integrity principles implemented across the application:
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-secondary-ink leading-relaxed">
              <p>
                <strong className="text-charcoal">1. Missing Data Integrity:</strong> Absent records are strictly rendered as unavailable (&lsquo;—&rsquo;) and are never coerced to zero.
              </p>
              <p>
                <strong className="text-charcoal">2. Historical Year Retention:</strong> Indicators retain their exact observed historical years. Indicators from differing years are never presented as contemporaneous without explicit disclosure.
              </p>
              <p>
                <strong className="text-charcoal">3. Priority Cohort Separation:</strong> Entities with all three required indicators (complete cohort) are reported separately from provisional entities with partial data.
              </p>
              <p>
                <strong className="text-charcoal">4. Model Metrics Interpretation:</strong> R&sup2; is reported strictly as explained variance across cross-validation splits, not accuracy. Regression residuals reflect model differences, never measured waste or inefficiency.
              </p>
              <p>
                <strong className="text-charcoal">5. Resource Planner Scope:</strong> The scenario planner operates on user-supplied parameters for decision support. National indicators do not automatically dictate local demand or stock.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
