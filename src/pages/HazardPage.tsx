import React, { Suspense, lazy, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  HeartHandshake,
  ListPlus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HAZARD_META } from '../data/i18n';
import type { HazardId, PrepareTab } from '../types';
import { HazardIcon } from '../components/BrandShield';
import { BackToPrepareButton } from '../components/BackToPrepareButton';
import { EmptyState, ErrorState, LoadingState } from '../components/StateViews';

const AskTab = lazy(() => import('../components/prepare/AskTab'));
const MapSheltersTab = lazy(() => import('../components/prepare/MapSheltersTab'));

const HAZARDS: HazardId[] = [
  'flood',
  'earthquake',
  'fire',
  'landslide',
  'cyclone',
  'others',
];

export const HazardPage: React.FC = () => {
  const {
    selectedHazard,
    setSelectedHazard,
    hazardTab,
    setHazardTab,
    guides,
    language,
    t,
    isOnline,
    demoListState,
    addGuideStepsToChecklist,
    setActivePage,
    reducedMotion,
  } = useApp();

  const [openSections, setOpenSections] = useState<{
    before: boolean;
    during: boolean;
    after: boolean;
  }>({
    before: true,
    during: true,
    after: true,
  });
  const [addedBanner, setAddedBanner] = useState(false);

  const [breathingActive, setBreathingActive] = useState(false);
  const [breathTick, setBreathTick] = useState(0);

  useEffect(() => {
    if (!breathingActive) {
      setBreathTick(0);
      return;
    }
    const timer = setInterval(() => {
      setBreathTick((prev) => (prev + 1) % 16);
    }, 1000);
    return () => clearInterval(timer);
  }, [breathingActive]);

  const activeGuide =
    guides.find((g) => g.hazard === selectedHazard) ?? guides[0];

  const handleAddSteps = () => {
    addGuideStepsToChecklist(selectedHazard);
    setAddedBanner(true);
    setTimeout(() => setAddedBanner(false), 4500);
  };

  const toggleSection = (key: 'before' | 'during' | 'after') => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getBreathingPhaseLabel = () => {
    if (breathTick < 4) return t.prepare.calm.phases.inhale;
    if (breathTick < 8) return t.prepare.calm.phases.hold;
    if (breathTick < 12) return t.prepare.calm.phases.exhale;
    return t.prepare.calm.phases.rest;
  };

  return (
    <section className="chapter !pt-14">
      <BackToPrepareButton />
      <div className="w-full max-w-6xl mx-auto space-y-5 sm:space-y-6">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[var(--text)]">
            {t.prepare.heading}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)]">
            {t.prepare.subheading}
          </p>
        </div>

        {/* 6 Hazard Buttons */}
        <div className="space-y-2.5">
          <h2 className="text-sm font-bold text-[var(--text-secondary)]">
            {t.prepare.selectHazard}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
            {HAZARDS.map((hazardId) => {
              const active = selectedHazard === hazardId;
              return (
                <button
                  key={hazardId}
                  type="button"
                  onClick={() => {
                    setSelectedHazard(hazardId);
                    setAddedBanner(false);
                  }}
                  aria-pressed={active}
                  className={`min-h-[52px] sm:min-h-[56px] p-2.5 sm:p-3 rounded-xl border text-left flex items-center gap-2 sm:gap-3 transition-colors ${
                    active
                      ? 'bg-[var(--amber)] text-[var(--on-accent)] border-[var(--amber)] font-extrabold shadow-sm'
                      : 'bg-[var(--navy)]/95 text-[var(--text)] border-[var(--border-hairline)] hover:bg-[var(--deep-blue)]'
                  }`}
                >
                  <HazardIcon hazard={hazardId} className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                  <span className="text-xs sm:text-sm font-bold truncate">
                    {HAZARD_META[hazardId][language]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inner Hazard Tabs: Guide | Stay Calm | Ask | Map & Shelters */}
        <div
          role="tablist"
          aria-label={t.nav.hazard}
          className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex sm:flex-wrap gap-1.5 p-1.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--navy)]/95 shadow-sm"
        >
          {(['guide', 'calm', 'ask', 'map'] as PrepareTab[]).map((tabKey) => {
            const active = hazardTab === tabKey;
            return (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setHazardTab(tabKey)}
                className={`min-h-[44px] px-2.5 sm:px-4 rounded-lg text-xs sm:text-sm font-bold text-center leading-tight sm:whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[var(--amber)] text-[var(--on-accent)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {t.prepare.tabs[tabKey]}
              </button>
            );
          })}
        </div>

        {/* Active Guide Content */}
        {hazardTab === 'guide' && demoListState === 'loading' && <LoadingState />}
        {hazardTab === 'guide' && demoListState === 'error' && <ErrorState />}
        {hazardTab === 'guide' && demoListState === 'empty' && <EmptyState />}

        {hazardTab === 'guide' && demoListState === 'normal' && activeGuide && (
          <div className="space-y-5 sm:space-y-6">
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/95 p-4 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
                <div className="space-y-1 min-w-0">
                  <h2 className="font-display text-xl sm:text-3xl font-bold text-[var(--text)]">
                    {activeGuide.title[language]}
                  </h2>
                  <p className="text-sm sm:text-base text-[var(--text-readable-muted)]">
                    {activeGuide.summary[language]}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddSteps}
                  className="button w-full sm:w-auto text-xs sm:text-sm whitespace-normal sm:whitespace-nowrap text-center leading-snug shrink-0"
                >
                  <ListPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.prepare.addToChecklist}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[var(--text-readable-muted)]">
                <span>
                  <strong className="text-[var(--text)]">
                    {t.prepare.publisher}:
                  </strong>{' '}
                  {activeGuide.publisher}
                </span>
                <span>
                  <strong className="text-[var(--text)]">
                    {t.prepare.reviewedOn}:
                  </strong>{' '}
                  <span className="font-mono tabular-nums">
                    {activeGuide.reviewed_on}
                  </span>
                </span>
                {isOnline ? (
                  <a
                    href={activeGuide.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[var(--amber)] underline"
                  >
                    <span>{t.prepare.openSource}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="font-semibold text-[var(--status-amber-text)]">
                    {t.prepare.openSource} ({t.global.needsInternet})
                  </span>
                )}
              </div>

              {addedBanner && (
                <div
                  role="status"
                  className="rounded-xl border border-[var(--status-ok-text)] bg-[var(--status-ok-bg)] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-[var(--status-ok-text)]"
                >
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{t.prepare.addedToChecklist}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setActivePage('checklist')}
                    className="underline font-bold min-h-[36px]"
                  >
                    {t.nav.checklist} →
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5 items-start">
              {(['before', 'during', 'after'] as const).map((phase) => {
                const isOpen = openSections[phase];
                const items = activeGuide.steps[phase];
                const phaseTitle = t.prepare[phase];

                return (
                  <section
                    key={phase}
                    className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/95 p-4 sm:p-5 shadow-sm space-y-3.5 sm:space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-hairline)]">
                      <h3 className="font-display text-lg font-bold text-[var(--text)]">
                        {phaseTitle} ({items.length})
                      </h3>
                      <button
                        type="button"
                        onClick={() => toggleSection(phase)}
                        aria-expanded={isOpen}
                        aria-label={`${phaseTitle} ${isOpen ? t.global.close : 'open'}`}
                        className="min-h-[40px] min-w-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] flex items-center justify-center text-[var(--text)]"
                      >
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    {isOpen && (
                      <ol className="space-y-3">
                        {items.map((step, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <span className="w-7 h-7 rounded-full bg-[var(--amber)] text-[var(--on-accent)] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                              {idx + 1}
                            </span>
                            <span className="text-sm text-[var(--text)] leading-relaxed">
                              {step[language]}
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        )}

        {/* Stay Calm Tab (Side-by-Side 3-Column Layout) */}
        {hazardTab === 'calm' && (
          <div
            aria-labelledby="stay-calm-heading"
            className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/95 p-4 sm:p-7 shadow-sm space-y-5 sm:space-y-6"
          >
            <div className="flex items-start gap-2.5 sm:gap-3">
              <HeartHandshake
                className="w-6 h-6 sm:w-7 sm:h-7 text-[var(--amber)] shrink-0 mt-1"
                aria-hidden="true"
              />
              <div>
                <h2
                  id="stay-calm-heading"
                  className="font-display text-xl sm:text-3xl font-extrabold title"
                >
                  {t.prepare.calm.title}
                </h2>
                <p className="text-sm sm:text-base text-[var(--text-readable-muted)]">
                  {t.prepare.calm.subtitle}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5 items-stretch">
              {/* Column 1: 3 Calm Steps */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-4 sm:p-5 flex flex-col justify-between space-y-3">
                <h3 className="text-base font-bold text-[var(--text)]">
                  {t.prepare.calm.threeLinesTitle}
                </h3>
                <ul className="space-y-2.5 flex-1">
                  {t.prepare.calm.threeLines.map((line, idx) => (
                    <li
                      key={idx}
                      className="rounded-xl border border-[var(--border-hairline)] bg-[var(--navy)]/80 px-3.5 py-3 font-semibold text-sm text-[var(--text)] leading-relaxed"
                    >
                      {line}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 2: Box Breathing */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-4 sm:p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[var(--text)]">
                    {t.prepare.calm.breathingTitle}
                  </h3>
                  <p
                    aria-live="polite"
                    className="text-base font-bold text-[var(--amber)] min-h-[28px]"
                  >
                    {breathingActive
                      ? getBreathingPhaseLabel()
                      : t.prepare.calm.phases.inhale}
                  </p>
                </div>

                <div className="flex items-center justify-center py-3">
                  <div
                    className={`w-28 h-28 rounded-full border-4 border-[var(--amber)] bg-[var(--navy)] flex items-center justify-center ${
                      !reducedMotion && breathingActive
                        ? 'transition-transform duration-700'
                        : ''
                    }`}
                    style={{
                      transform:
                        !reducedMotion && breathingActive && breathTick < 8
                          ? 'scale(1.12)'
                          : 'scale(1)',
                    }}
                  >
                    <span className="font-mono text-2xl font-bold text-[var(--text)] tabular-nums">
                      {breathingActive ? `${(breathTick % 4) + 1}s` : '4s'}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setBreathingActive(!breathingActive)}
                  className="button w-full text-sm"
                >
                  {breathingActive
                    ? t.prepare.calm.stopBreathing
                    : t.prepare.calm.startBreathing}
                </button>
              </div>

              {/* Column 3: 5-4-3-2-1 Grounding */}
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-4 sm:p-5 flex flex-col justify-between space-y-3">
                <h3 className="text-base font-bold text-[var(--text)]">
                  {t.prepare.calm.groundingTitle}
                </h3>
                <ol className="space-y-2.5 flex-1">
                  {t.prepare.calm.groundingSteps.map((step, i) => (
                    <li
                      key={i}
                      className="text-sm text-[var(--text-secondary)] leading-relaxed"
                    >
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* Ask Tab */}
        {hazardTab === 'ask' && (
          <Suspense fallback={<LoadingState />}>
            <AskTab />
          </Suspense>
        )}

        {/* Map & Shelters Tab */}
        {hazardTab === 'map' && (
          <Suspense fallback={<LoadingState />}>
            <MapSheltersTab />
          </Suspense>
        )}
      </div>
    </section>
  );
};
