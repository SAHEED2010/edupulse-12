import Link from 'next/link';
import { ArrowRight, BarChart3, Compass, AlertCircle, GraduationCap, Calculator, FileText } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { DataStatusBanner } from '@/components/common/DataStatusBanner';
import { loadEducationData } from '@/lib/data/loader';

export default function HomePage() {
  const dataStatus = loadEducationData();

  return (
    <AppShell>
      <div className="space-y-12 py-4">
        {/* Editorial Hero Section */}
        <section className="max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-forest-selected border border-[#BBDAC7] text-forest text-xs font-semibold uppercase tracking-wider">
            10Alytics Global Hackathon 2026 &bull; Education Track &bull; SDG 12
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-charcoal leading-[1.15]">
            Find the gap. Plan the response.
          </h1>

          <p className="text-base sm:text-lg text-secondary-ink leading-relaxed">
            EduPulse 12 is an educational intelligence and sustainable resource allocation platform. We support NGOs, planning authorities, and development organizations in identifying critical educational disparities and modeling resource-efficient textbook distribution strategies.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button asChild size="lg" className="gap-2">
              <Link href="/dashboard">
                Explore education data
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/planner">
                Sustainable Resource Planner
              </Link>
            </Button>
          </div>
        </section>

        {/* Data Architecture & Publication Status */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-secondary-ink">
            Data Architecture & Contract Status
          </h2>
          <DataStatusBanner statusResult={dataStatus} />
        </section>

        {/* Planned Route Architecture */}
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-charcoal">
              Platform Modules & Architecture
            </h2>
            <p className="text-sm text-secondary-ink mt-1">
              Modular decision-support architecture combining verified global datasets, empirical machine learning, and interactive resource modeling.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="hover:border-strong-rule transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 text-forest">
                  <BarChart3 className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase text-secondary-ink">Module 01</span>
                </div>
                <CardTitle className="text-base mt-2">
                  <Link href="/dashboard" className="hover:text-forest">
                    Global Overview
                  </Link>
                </CardTitle>
                <CardDescription>
                  Historical baseline indicators, out-of-school populations, and educational access aggregates.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-secondary-ink">
                Route: <code className="font-mono text-charcoal">/dashboard</code>
              </CardContent>
            </Card>

            <Card className="hover:border-strong-rule transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 text-forest">
                  <Compass className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase text-secondary-ink">Module 02</span>
                </div>
                <CardTitle className="text-base mt-2">
                  <Link href="/explore" className="hover:text-forest">
                    Country Explorer
                  </Link>
                </CardTitle>
                <CardDescription>
                  Searchable country indicator atlas with provenance tracking and individual country profile views.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-secondary-ink">
                Route: <code className="font-mono text-charcoal">/explore</code> &bull; <code className="font-mono text-charcoal">/explore/[code]</code>
              </CardContent>
            </Card>

            <Card className="hover:border-strong-rule transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 text-forest">
                  <AlertCircle className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase text-secondary-ink">Module 03</span>
                </div>
                <CardTitle className="text-base mt-2">
                  <Link href="/priorities" className="hover:text-forest">
                    Priority Intelligence
                  </Link>
                </CardTitle>
                <CardDescription>
                  Multi-component need assessment separating complete comparable cohorts from provisional records.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-secondary-ink">
                Route: <code className="font-mono text-charcoal">/priorities</code>
              </CardContent>
            </Card>

            <Card className="hover:border-strong-rule transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 text-forest">
                  <GraduationCap className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase text-secondary-ink">Module 04</span>
                </div>
                <CardTitle className="text-base mt-2">
                  <Link href="/learning" className="hover:text-forest">
                    Learning Intelligence
                  </Link>
                </CardTitle>
                <CardDescription>
                  Learning-adjusted years (LAYS) modeling, cross-validation metrics, and documented ML limitations.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-secondary-ink">
                Route: <code className="font-mono text-charcoal">/learning</code>
              </CardContent>
            </Card>

            <Card className="hover:border-strong-rule transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 text-forest">
                  <Calculator className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase text-secondary-ink">Flagship</span>
                </div>
                <CardTitle className="text-base mt-2">
                  <Link href="/planner" className="hover:text-forest">
                    Sustainable Resource Planner
                  </Link>
                </CardTitle>
                <CardDescription>
                  Interactive scenario modeling: compare new procurement vs reuse refurbishment at equal learner reach.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-secondary-ink">
                Route: <code className="font-mono text-charcoal">/planner</code>
              </CardContent>
            </Card>

            <Card className="hover:border-strong-rule transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2 text-forest">
                  <FileText className="w-5 h-5" />
                  <span className="text-xs font-mono uppercase text-secondary-ink">Transparency</span>
                </div>
                <CardTitle className="text-base mt-2">
                  <Link href="/methodology" className="hover:text-forest">
                    Research Methodology
                  </Link>
                </CardTitle>
                <CardDescription>
                  Documented data sources, indicator formulas, coverage constraints, and licensing status.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-xs text-secondary-ink">
                Route: <code className="font-mono text-charcoal">/methodology</code>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
