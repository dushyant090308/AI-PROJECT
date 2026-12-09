import React from 'react';
import { PhoneCall, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HAZARD_META } from '../data/i18n';

export const PanicModeOverlay: React.FC = () => {
  const {
    panicMode,
    setPanicMode,
    guides,
    selectedHazard,
    language,
    t,
  } = useApp();

  if (!panicMode) return null;

  const activeGuide =
    guides.find((g) => g.hazard === selectedHazard) ?? guides[0];
  const threeSteps = activeGuide?.panicSteps.slice(0, 3) ?? [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="panic-mode-heading"
      className="fixed inset-0 z-50 bg-[var(--bg-canvas)] text-[var(--text)] overflow-y-auto p-4 sm:p-8 flex flex-col justify-between"
    >
      <div className="max-w-2xl w-full mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div className="text-sm font-bold text-[var(--amber)]">
            {HAZARD_META[selectedHazard][language]}
          </div>
          <button
            type="button"
            onClick={() => setPanicMode(false)}
            className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--navy)] text-sm font-semibold text-[var(--text)] shadow-sm"
          >
            <X className="w-5 h-5" aria-hidden="true" />
            <span>{t.global.exitPanic}</span>
          </button>
        </div>

        <h1
          id="panic-mode-heading"
          className="font-display text-2xl sm:text-3xl font-bold title"
        >
          {t.global.panicTitle}
        </h1>

        <ol className="space-y-4">
          {threeSteps.map((step, index) => (
            <li
              key={index}
              className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)] p-5 flex items-start gap-4 shadow-sm"
            >
              <span className="w-10 h-10 rounded-full bg-[var(--amber)] text-[var(--on-accent)] font-display font-black text-lg flex items-center justify-center shrink-0 tabular-nums">
                {index + 1}
              </span>
              <p className="text-lg sm:text-xl font-semibold leading-snug text-[var(--text)]">
                {step[language]}
              </p>
            </li>
          ))}
        </ol>
      </div>

      <div className="max-w-2xl w-full mx-auto pt-6">
        <a
          href="tel:112"
          className="button w-full min-h-[60px] text-xl shadow-lg"
        >
          <PhoneCall className="w-6 h-6" aria-hidden="true" />
          <span>{t.global.call112}</span>
        </a>
      </div>
    </div>
  );
};
