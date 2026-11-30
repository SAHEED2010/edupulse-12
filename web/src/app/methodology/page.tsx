import { AppShell } from '@/components/layout/AppShell';
import { loadEducationData } from '@/lib/data/loader';

export default function MethodologyPage() {
  const result = loadEducationData();
  const data = result.status === 'ready' ? result.data : undefined;
  return (
    <AppShell>
      <div className="max-w-4xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold text-charcoal">Sources and methods</h1>
          <p className="text-secondary-ink">Understand what the evidence means, how the calculations work and where their limitations lie.</p>
          <p className="text-sm text-secondary-ink">Research version: {data?.methodologyVersion ?? 'Export unavailable'}</p>
        </header>
        <section className="rounded-lg border border-whisper-rule bg-surface p-5 space-y-3">
          <h2 className="text-lg font-semibold">Historical education evidence</h2>
          <p className="text-sm">The four supplied datasets cover education access, learning-adjusted schooling, out-of-school children and enrolment by gender during 2015–2020. Missing observations are not zero. Indicators may refer to different years.</p>
          {data?.sources.map(source => <p key={source.id} className="text-sm text-secondary-ink"><a className="underline" href={source.url}>{source.title}</a> · Licence: {source.licenceStatus}</p>)}
          <p className="text-sm">Source redistribution rights require confirmation before public deployment.</p>
        </section>
        <section className="rounded-lg border border-whisper-rule bg-surface p-5 space-y-3">
          <h2 className="text-lg font-semibold">Education needs and model estimates</h2>
          <p className="text-sm">The revised priority score equally weights normalized learning shortfall, lack of formal education and the logarithm of out-of-school child counts. Only complete records receive comparable ranks. Counts can favor larger populations.</p>
          <p className="text-sm">The revised fixed Ridge model uses five-fold held-out evaluation, with imputation and scaling inside training folds. Estimates are not forecasts. R² is not accuracy, and differences between recorded and estimated outcomes do not measure waste.</p>
          {data?.modelMetrics.map(metric => <p key={metric.model} className="text-sm text-secondary-ink">{metric.model}: R² {metric.r2?.toFixed(3) ?? 'unavailable'}; MAE {metric.maeYears?.toFixed(3) ?? 'unavailable'} years; RMSE {metric.rmseYears?.toFixed(3) ?? 'unavailable'} years ({metric.evaluation.replace(/_/g, ' ')}).</p>)}
        </section>
        <section className="rounded-lg border border-whisper-rule bg-surface p-5 space-y-3">
          <h2 className="text-lg font-semibold">How textbook planning works</h2>
          <p className="text-sm">The planner compares buying new, reuse only and an optimized combination. It maximizes complete learner kits, then minimizes cost, and favors reuse when costs tie. It assumes one homogeneous suitable book type.</p>
          <details className="text-sm space-y-2">
            <summary className="cursor-pointer font-medium">Calculation details</summary>
            <p>Demand = learners × books per learner. Total cost = new books × new unit cost + reused books × reuse unit cost. Counts are whole numbers, and costs are calculated in integer minor currency units.</p>
            <p>Equal-reach savings compare the optimized cost with buying new books for exactly the same number of supplied learners, even when that hypothetical baseline exceeds the budget.</p>
          </details>
          <p className="text-sm">Avoided purchases are a hypothetical resource-consumption proxy, not measured waste or carbon reduction. Local inventory and costs must be verified before real decisions.</p>
        </section>
        <section className="space-y-2 text-sm">
          <h2 className="text-lg font-semibold">Technical documentation</h2>
          {['A03_RESEARCH_V2','MODEL_CARD','RESOURCE_PLANNER','DATA_INVENTORY'].map(name => <a key={name} className="block text-forest underline" href={'https://github.com/SAHEED2010/edupulse-12/blob/main/docs/'+name+'.md'}>{name.replace(/_/g,' ')}</a>)}
        </section>
      </div>
    </AppShell>
  );
}
