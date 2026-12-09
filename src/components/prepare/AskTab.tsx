import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ExternalLink,
  Loader2,
  Mic,
  MicOff,
  PhoneCall,
  RotateCcw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useVoiceCommands } from '../../hooks/useSpeech';
import { NeedsInternetNotice } from '../StateViews';

interface AskApiResponse {
  matched: boolean;
  sanitizedQuery: string;
  steps: string[];
  fixedFallback?: string;
  citation?: {
    guideId: string;
    guideTitle: string;
    publisher: string;
    sourceTitle: string;
    sourceUrl: string;
    reviewedOn: string;
  };
  aiMode: 'api' | 'mock';
  modeLabel: string;
}

const AskTab: React.FC = () => {
  const { selectedHazard, language, t, isOnline, askConfig } = useApp();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AskApiResponse | null>(null);

  const handleSearch = async (inputText: string) => {
    const trimmed = inputText.trim();
    if (!trimmed || !isOnline) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          language,
          hazard: selectedHazard,
        }),
      });
      if (!response.ok) {
        const errData = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errData.error || t.prepare.ask.errorAnswer);
      }
      const data = (await response.json()) as AskApiResponse;
      setResult(data);
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message ? err.message : t.prepare.ask.errorAnswer
      );
    } finally {
      setLoading(false);
    }
  };

  const voice = useVoiceCommands(language, (transcript) => {
    setQuery(transcript);
    if (isOnline) {
      void handleSearch(transcript);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOnline) return;
    void handleSearch(query);
  };

  const activeModeLabel = result?.modeLabel || askConfig.modeLabel;
  const isMockMode = (result?.aiMode ?? askConfig.aiMode) === 'mock';

  return (
    <section
      aria-labelledby="ask-tab-heading"
      className="reveal rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 backdrop-blur-sm p-4 sm:p-7 space-y-4 sm:space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-start justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
        <div className="space-y-1 min-w-0">
          <h2
            id="ask-tab-heading"
            className="font-display text-xl sm:text-2xl font-bold title"
          >
            {t.prepare.ask.title}
          </h2>
          <p className="text-sm text-[var(--text-readable-muted)]">
            {t.prepare.ask.subtitle}
          </p>
        </div>

        {/* Required explicit mode label (AC-A4 / PRD Section 8) */}
        <div
          role="note"
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-bold max-w-full whitespace-normal sm:whitespace-nowrap self-start shrink-0 ${
            isMockMode
              ? 'border-[var(--status-amber-border)] bg-[var(--status-amber-bg)] text-[var(--status-amber-text)]'
              : 'border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] text-[var(--status-ok-text)]'
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{activeModeLabel}</span>
        </div>
      </div>

      {!isOnline ? (
        <NeedsInternetNotice message={t.prepare.ask.offlineMessage} />
      ) : (
        <>
          <form onSubmit={handleSubmit} className="space-y-3">
            <label htmlFor="ask-query-input" className="sr-only">
              {t.prepare.ask.placeholder}
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
              <input
                id="ask-query-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.prepare.ask.placeholder}
                maxLength={240}
                className="flex-1 min-h-[48px] px-3.5 sm:px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] text-[var(--text)] placeholder:text-[var(--text-muted)]"
              />
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="button w-full sm:w-auto text-sm whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{t.prepare.ask.askBtn}</span>
              </button>
              {voice.isSupported && (
                <button
                  type="button"
                  onClick={voice.startListening}
                  aria-pressed={voice.isListening}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-4 rounded-full border border-[var(--border-hairline)] bg-[var(--deep-blue)] text-[var(--text)] font-semibold text-sm whitespace-nowrap shrink-0"
                >
                  {voice.isListening ? (
                    <MicOff className="w-4 h-4 text-[var(--rose)]" aria-hidden="true" />
                  ) : (
                    <Mic className="w-4 h-4 text-[var(--amber)]" aria-hidden="true" />
                  )}
                  <span>
                    {voice.isListening
                      ? t.checklist.voiceListening
                      : t.prepare.ask.voiceAskBtn}
                  </span>
                </button>
              )}
            </div>
            <p className="text-xs text-[var(--text-readable-muted)]">
              {t.prepare.ask.privacyNotice}
            </p>
          </form>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[var(--text-readable-muted)]">
              {t.prepare.ask.sampleLabel}
            </p>
            <div className="flex flex-wrap gap-2">
              {t.prepare.ask.samples.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setQuery(sample);
                    void handleSearch(sample);
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-xs font-medium text-[var(--text)] text-left"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-5 flex items-center gap-3 text-sm text-[var(--text-secondary)]"
            >
              <Loader2 className="w-5 h-5 animate-spin text-[var(--amber)] shrink-0" aria-hidden="true" />
              <span>{t.prepare.ask.loadingAnswer}</span>
            </div>
          )}

          {errorMsg && !loading && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--status-red-border)] bg-[var(--status-red-bg)] p-5 space-y-3"
            >
              <div className="flex items-start gap-2.5 text-sm font-semibold text-[var(--status-red-text)]">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleSearch(query)}
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-full bg-[var(--amber)] text-[var(--on-accent)] text-xs font-bold"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{t.global.retry}</span>
                </button>
                <a href="tel:112" className="button text-sm">
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                  <span>{t.global.call112}</span>
                </a>
              </div>
            </div>
          )}

          {result && !loading && !errorMsg && (
            <div
              aria-live="polite"
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-5 space-y-4"
            >
              {result.matched && result.citation ? (
                <>
                  <ol className="space-y-2.5">
                    {result.steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-full bg-[var(--amber)] text-[var(--on-accent)] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {i + 1}
                        </span>
                        <span className="text-[var(--text)] leading-relaxed">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                  <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-readable-muted)]">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <BookOpen className="w-4 h-4 shrink-0 text-[var(--amber)]" aria-hidden="true" />
                      <span className="font-semibold text-[var(--text)]">
                        {t.prepare.ask.citationPrefix}:
                      </span>
                      <span>{result.citation.guideTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{result.citation.publisher}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {result.citation.reviewedOn}
                      </span>
                    </div>
                    <a
                      href={result.citation.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[var(--amber)] hover:underline"
                    >
                      <span>{t.prepare.openSource}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <p className="text-base font-bold text-[var(--text)]">
                    {result.fixedFallback}
                  </p>
                  <a href="tel:112" className="button text-sm">
                    <PhoneCall className="w-4 h-4" aria-hidden="true" />
                    <span>{t.global.call112}</span>
                  </a>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default AskTab;
