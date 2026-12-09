import React from 'react';
import { ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BackToPrepareButton } from '../components/BackToPrepareButton';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  NeedsInternetNotice,
} from '../components/StateViews';

export const SourcesPage: React.FC = () => {
  const { language, t, isOnline, demoListState, sources } = useApp();

  return (
    <div>
      {/* Official Source Mapping Registry & Reviewed Documents Side by Side */}
      <section className="chapter !pt-14">
        <BackToPrepareButton />
        <div className="w-full max-w-6xl mx-auto space-y-6">
          <div className="space-y-2">
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold title">
              {t.sources.heading}
            </h1>
            <p className="chapter-lead">{t.sources.subheading}</p>
          </div>

          {!isOnline && <NeedsInternetNotice message={t.sources.offlineNotice} />}

          {demoListState === 'loading' && <LoadingState />}
          {demoListState === 'error' && <ErrorState />}
          {demoListState === 'empty' && <EmptyState />}

          {demoListState === 'normal' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-start">
              {/* Left: Official Source Mapping Registry */}
              <section
                aria-labelledby="source-mapping-heading"
                className="md:col-span-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 backdrop-blur-sm overflow-hidden"
              >
                <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
                  <h2
                    id="source-mapping-heading"
                    className="font-display text-lg font-bold text-[var(--text)]"
                  >
                    {t.sources.tableHeading}
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[var(--deep-blue)]/70 border-b border-[var(--border-hairline)]">
                        <th
                          scope="col"
                          className="px-4 py-3 text-xs font-bold text-[var(--text-secondary)]"
                        >
                          {t.sources.topicCol}
                        </th>
                        <th
                          scope="col"
                          className="px-4 py-3 text-xs font-bold text-[var(--text-secondary)]"
                        >
                          {t.sources.publisherCol}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {sources.map((row) => (
                        <tr key={row.id}>
                          <td className="px-4 py-3 text-xs sm:text-sm font-medium text-[var(--text)]">
                            {language === 'hi' ? row.topicHi : row.topic}
                          </td>
                          <td className="px-4 py-3 text-xs sm:text-sm font-bold text-[var(--amber)]">
                            {row.publisher}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Right: Reviewed Documents & Official Links */}
              <section
                aria-labelledby="source-records-heading"
                className="md:col-span-7 rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 backdrop-blur-sm overflow-hidden"
              >
                <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
                  <h2
                    id="source-records-heading"
                    className="font-display text-lg font-bold text-[var(--text)]"
                  >
                    {t.sources.recordsHeading}
                  </h2>
                </div>

                <ul className="divide-y divide-[var(--border-hairline)]">
                  {sources.map((row) => (
                    <li
                      key={row.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <h3 className="font-bold text-sm sm:text-base text-[var(--text)] leading-snug">
                          {language === 'hi'
                            ? row.documentTitleHi
                            : row.documentTitle}
                        </h3>
                        <p className="text-xs text-[var(--text-readable-muted)]">
                          <span className="font-semibold text-[var(--amber)]">
                            {row.publisher}
                          </span>{' '}
                          · {language === 'hi' ? row.topicHi : row.topic} ·{' '}
                          {t.sources.reviewedOnLabel}:{' '}
                          <span className="font-mono tabular-nums">
                            {row.reviewedOn}
                          </span>
                        </p>
                        <p className="text-xs text-[var(--text-readable-muted)]">
                          {row.requiresInternetNote}
                        </p>
                      </div>

                      {isOnline ? (
                        <a
                          href={row.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 rounded-full bg-[var(--amber)] hover:bg-[var(--accent-teal-hover)] text-[var(--on-accent)] text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
                        >
                          <span>{t.sources.visitOfficial}</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="inline-flex items-center min-h-[42px] px-3 rounded-xl bg-[var(--status-amber-bg)] text-xs font-bold text-[var(--status-amber-text)] whitespace-nowrap shrink-0">
                          {t.global.needsInternet}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
