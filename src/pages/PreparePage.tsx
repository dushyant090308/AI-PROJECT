import React, { useMemo } from 'react';
import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DisasterRiskMapCard } from '../components/prepare/DisasterRiskMapCard';

export const PreparePage: React.FC = () => {
  const { language, t, openHazardPage, setActivePage } = useApp();

  const formattedTimestamp = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date());
    } catch {
      return '2026-01-16';
    }
  }, [language]);

  const written = t.prepare.dashboard.writtenWorks;

  return (
    <div className="pb-4">
      <section className="chapter">
        <div className="w-full max-w-6xl mx-auto space-y-5">
          {/* Top Heading & Date Timestamp */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3">
            <div className="space-y-1">
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[var(--text)]">
                {t.prepare.dashboard.sectionHeading}
              </h1>
              <p className="text-sm sm:text-base text-[var(--text-muted)]">
                {t.prepare.subheading}
              </p>
            </div>

            <div className="text-xs font-medium text-[var(--text-readable-muted)] tabular-nums shrink-0">
              <span>{formattedTimestamp}</span>
            </div>
          </div>

          {/* Side-by-Side Disaster Risk Map & Preparedness Written Guidance */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-start">
            <div className="md:col-span-7 flex">
              <DisasterRiskMapCard onViewFullMap={() => openHazardPage('map')} />
            </div>

            <aside
              aria-labelledby="prepare-written-works-heading"
              className="md:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/95 p-4 sm:p-5 shadow-sm flex flex-col gap-4"
            >
              <div className="space-y-3">
                <div className="space-y-1 pb-2.5 border-b border-[var(--border-hairline)]">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--amber)]">
                    <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.regionTag}</span>
                  </div>
                  <h2
                    id="prepare-written-works-heading"
                    className="font-display text-lg sm:text-xl font-bold text-[var(--text)]"
                  >
                    {written.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-readable-muted)] leading-relaxed">
                    {written.subtitle}
                  </p>
                </div>

                {/* How to Read the Risk Map */}
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[var(--text)]">
                    {written.mapGuideTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {written.mapGuideBody}
                  </p>
                </div>

                {/* Core Action Principles */}
                <div className="space-y-2 pt-2 border-t border-[var(--border-hairline)]">
                  <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--text)]">
                    <ShieldCheck className="w-4 h-4 text-[var(--amber)] shrink-0" aria-hidden="true" />
                    <span>{written.rulesTitle}</span>
                  </h3>
                  <ul className="divide-y divide-[var(--border-hairline)]">
                    {written.rules.map((rule) => (
                      <li key={rule.heading} className="py-2 first:pt-0.5 last:pb-0.5 space-y-0.5">
                        <p className="text-xs sm:text-sm font-bold text-[var(--text)]">
                          {rule.heading}
                        </p>
                        <p className="text-xs text-[var(--text-readable-muted)] leading-relaxed">
                          {rule.detail}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Quick Navigation Links */}
              <div className="pt-2.5 border-t border-[var(--border-hairline)] space-y-2">
                <p className="text-xs font-bold text-[var(--text-readable-muted)]">
                  {written.quickJumpTitle}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => openHazardPage('guide')}
                    className="inline-flex items-center justify-between gap-2 min-h-[42px] px-3.5 rounded-xl bg-[var(--amber)] hover:bg-[var(--accent-teal-hover)] text-[var(--on-accent)] text-xs font-bold whitespace-nowrap transition-colors"
                  >
                    <span className="truncate">{written.openHazardsBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePage('checklist')}
                    className="inline-flex items-center justify-between gap-2 min-h-[42px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-[var(--text)] text-xs font-semibold whitespace-nowrap transition-colors"
                  >
                    <span className="truncate">{written.openChecklistBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePage('kit')}
                    className="inline-flex items-center justify-between gap-2 min-h-[42px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-[var(--text)] text-xs font-semibold whitespace-nowrap transition-colors"
                  >
                    <span className="truncate">{written.openKitBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePage('sources')}
                    className="inline-flex items-center justify-between gap-2 min-h-[42px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-[var(--text)] text-xs font-semibold whitespace-nowrap transition-colors"
                  >
                    <span className="truncate">{written.openSourcesBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                </div>
                <p className="text-[11px] text-[var(--text-readable-muted)]">
                  {written.sourceFooter}
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
};
