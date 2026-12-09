import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Play,
  RotateCcw,
  Sliders,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { DemoListState } from '../types';
import {
  runFrontendE2ESuite,
  type E2ETestResult,
} from '../utils/e2eTestSuite';

export const DemoControlsDrawer: React.FC = () => {
  const {
    t,
    simulatedOffline,
    setSimulatedOffline,
    demoListState,
    setDemoListState,
    resetAllDemoData,
  } = useApp();

  const [open, setOpen] = useState(false);
  const [resetMessage, setResetMessage] = useState(false);
  const [testResults, setTestResults] = useState<E2ETestResult[] | null>(null);

  const handleReset = async () => {
    await resetAllDemoData();
    setResetMessage(true);
    setTimeout(() => setResetMessage(false), 3000);
  };

  const handleRunTests = () => {
    const results = runFrontendE2ESuite();
    setTestResults(results);
  };

  return (
    <aside
      aria-label={t.demo.buttonLabel}
      className="relative z-[1] max-w-6xl w-full mx-auto px-3 sm:px-4 lg:px-6 pb-28 lg:pb-12 pt-4"
    >
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text)]"
        >
          <span className="inline-flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[var(--amber)]" aria-hidden="true" />
            <span>{t.demo.buttonLabel}</span>
          </span>
          {open ? (
            <ChevronUp className="w-4 h-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        {open && (
          <div className="border-t border-[var(--border-hairline)] p-4 sm:p-5 space-y-5">
            <p className="text-xs font-medium text-[var(--text-readable-muted)]">
              {t.demo.title}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[var(--text)]">
                  {t.demo.networkLabel}
                </span>
                <div className="inline-flex rounded-lg border border-[var(--border-hairline)] p-0.5 bg-[var(--night)]">
                  <button
                    type="button"
                    onClick={() => setSimulatedOffline(false)}
                    className={`min-h-[44px] px-3 rounded-md text-xs font-bold ${
                      !simulatedOffline
                        ? 'bg-[var(--amber)] text-[var(--on-accent)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {t.global.online}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimulatedOffline(true)}
                    className={`min-h-[44px] px-3 rounded-md text-xs font-bold ${
                      simulatedOffline
                        ? 'bg-[var(--rose)] text-[var(--on-accent)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    {t.global.offline}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[var(--text)]">
                  {t.demo.listStateLabel}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    ['normal', 'loading', 'error', 'empty'] as DemoListState[]
                  ).map((stateKey) => (
                    <button
                      key={stateKey}
                      type="button"
                      onClick={() => setDemoListState(stateKey)}
                      className={`min-h-[44px] px-3 rounded-lg border text-xs font-bold ${
                        demoListState === stateKey
                          ? 'bg-[var(--amber)] text-[var(--on-accent)] border-[var(--amber)]'
                          : 'bg-[var(--night)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
                      }`}
                    >
                      {t.demo.states[stateKey]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[var(--text)]">
                  IndexedDB & E2E Tests
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-xs font-semibold text-[var(--text)]"
                  >
                    <RotateCcw className="w-4 h-4 text-[var(--amber)]" aria-hidden="true" />
                    <span>{t.demo.resetDb}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRunTests}
                    className="inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-lg bg-[var(--amber)] text-[var(--on-accent)] text-xs font-bold"
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    <span>Run Tests (T1–T6)</span>
                  </button>
                </div>
                {resetMessage && (
                  <p className="text-xs text-[var(--status-ok-text)] font-medium">
                    {t.demo.resetSuccess}
                  </p>
                )}
              </div>
            </div>

            {testResults && (
              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-4 space-y-2.5">
                <p className="text-xs font-bold text-[var(--text)]">
                  Frontend Verification Results ({testResults.filter((r) => r.passed).length}/{testResults.length} passed)
                </p>
                <ul className="space-y-2">
                  {testResults.map((res) => (
                    <li
                      key={res.id}
                      className="flex items-start gap-2.5 text-xs"
                    >
                      {res.passed ? (
                        <CheckCircle2
                          className="w-4 h-4 shrink-0 text-[var(--status-ok-text)] mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="w-4 h-4 shrink-0 text-[var(--status-red-text)] mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div>
                        <span className="font-mono font-bold text-[var(--amber)]">
                          {res.id}
                        </span>{' '}
                        <span className="font-semibold text-[var(--text)]">
                          {res.name}:
                        </span>{' '}
                        <span className="text-[var(--text-readable-muted)]">
                          {res.detail}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
