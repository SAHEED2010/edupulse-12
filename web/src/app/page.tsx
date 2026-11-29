import Link from 'next/link';
import { ArrowRight, BarChart3, Compass, AlertCircle, GraduationCap, Calculator, FileText } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { loadEducationData } from '@/lib/data/loader';

const sections = [
  { href: '/dashboard', title: 'Education overview', description: 'See the historical picture of education access and learning.', icon: BarChart3 },
  { href: '/explore', title: 'Explore a country', description: 'Find available education indicators and compare their observation years.', icon: Compass },
  { href: '/priorities', title: 'Understand education needs', description: 'See where multiple needs overlap and where evidence is incomplete.', icon: AlertCircle },
  { href: '/learning', title: 'Learning outcomes', description: 'Explore recorded learning outcomes and how well our model estimates them.', icon: GraduationCap },
  { href: '/planner', title: 'Plan textbook resources', description: 'Compare buying new books, reusing suitable books and combining both.', icon: Calculator },
  { href: '/methodology', title: 'Sources and methods', description: 'Understand where the evidence comes from and what it cannot tell us.', icon: FileText },
];

export default function HomePage() {
  const dataStatus = loadEducationData();
  return (
    <AppShell>
      <div className="space-y-10 py-4">
        <section className="max-w-3xl space-y-5">
          <p className="text-sm font-semibold text-forest">Education evidence · Responsible consumption (SDG 12)</p>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-charcoal leading-tight">
            Help more learners with the resources available.
          </h1>
          <p className="text-base sm:text-lg text-secondary-ink leading-relaxed">
            Explore historical education needs and compare practical textbook plans. EduPulse 12 helps schools, NGOs and education planners understand the evidence and make better-informed resource decisions.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg"><Link href="/dashboard">Explore education data <ArrowRight className="ml-2 w-4 h-4" aria-hidden="true" /></Link></Button>
            <Button asChild variant="secondary" size="lg"><Link href="/planner">Plan textbook resources</Link></Button>
          </div>
          <p className="text-sm text-secondary-ink">Historical evidence from 2015–2020. Resource plans are hypothetical, not measured environmental outcomes.</p>
        </section>
        <section className="space-y-4" aria-labelledby="journey-title">
          <h2 id="journey-title" className="text-xl font-semibold">From evidence to action</h2>
          <ol className="grid gap-3 sm:grid-cols-3">
            {[
              ['Understand the need', 'Explore education access and learning indicators.'],
              ['Compare options', 'Set a budget, learner target and suitable textbook stock.'],
              ['Review the plan', 'Compare coverage, spending and potential avoided purchases.'],
            ].map(([title, description], index) => (
              <li key={title} className="border border-whisper-rule rounded-lg bg-surface p-4 space-y-2">
                <span className="text-sm font-semibold text-forest">Step {index + 1}</span>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-secondary-ink">{description}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="space-y-4" aria-labelledby="tools-title">
          <h2 id="tools-title" className="text-xl font-semibold">Choose what you want to do</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {sections.map(({ href, title, description, icon: Icon }) => (
              <Link key={href} href={href} className="group block rounded-lg border border-whisper-rule bg-surface p-5 space-y-3 hover:border-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest">
                <Icon className="w-5 h-5 text-forest" aria-hidden="true" />
                <h3 className="font-semibold flex items-center justify-between gap-2">{title}<ArrowRight className="w-4 h-4 shrink-0 text-forest" aria-hidden="true" /></h3>
                <p className="text-sm text-secondary-ink leading-relaxed">{description}</p>
              </Link>
            ))}
          </div>
        </section>
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">About the evidence</h2>
          <p className="text-sm text-secondary-ink">Education gaps do not directly measure textbook waste. The planner compares scenarios using assumptions you provide.</p>
          <DataStatusBanner statusResult={dataStatus} />
        </section>
      </div>
    </AppShell>
  );
}
