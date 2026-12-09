import React, { useEffect } from 'react';
import {
  BookOpen,
  ExternalLink,
  MapPin,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HAZARD_META } from '../../data/i18n';
import {
  formatAlertTimestamp,
  getSeveritySurfaceStyle,
  getSeverityTextColor,
  HazardGlyph,
} from './NotificationShared';

export const NotificationReaderModal: React.FC = () => {
  const {
    selectedNotification,
    closeNotificationReader,
    setSelectedHazard,
    openHazardPage,
    readAloud,
    isOnline,
    language,
    t,
  } = useApp();

  useEffect(() => {
    if (!selectedNotification) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeNotificationReader();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedNotification, closeNotificationReader]);

  if (!selectedNotification) return null;

  const hazardLabel =
    HAZARD_META[selectedNotification.hazard]?.[language] ??
    selectedNotification.hazard;
  const severityLabel =
    t.notifications.severities[selectedNotification.severity];

  const handleOpenSafetyGuide = () => {
    setSelectedHazard(selectedNotification.hazard);
    openHazardPage('guide');
    closeNotificationReader();
  };

  const handleSpeakNotification = () => {
    if (readAloud.isSpeaking) {
      readAloud.stop();
      return;
    }
    const text = [
      selectedNotification.title[language],
      selectedNotification.location[language],
      selectedNotification.details[language],
      `${t.notifications.safetyActionTitle}: ${selectedNotification.safetyAction[language]}`,
    ].join('. ');
    readAloud.speakText(text);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeNotificationReader();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notification-reader-title"
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)] text-[var(--text)] shadow-2xl p-6 sm:p-8 space-y-6"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <span
              className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${getSeveritySurfaceStyle(
                selectedNotification.severity
              )}`}
            >
              <HazardGlyph
                hazard={selectedNotification.hazard}
                className="w-5 h-5"
              />
            </span>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                <span
                  className={`font-bold ${getSeverityTextColor(
                    selectedNotification.severity
                  )}`}
                >
                  {t.notifications.popupKicker} · {hazardLabel} · {severityLabel}
                </span>
                <span aria-hidden="true" className="text-[var(--text-readable-muted)]">
                  ·
                </span>
                <span className="text-[var(--text-readable-muted)] tabular-nums">
                  {formatAlertTimestamp(selectedNotification.occurredAt, language)}
                </span>
              </div>

              <h2
                id="notification-reader-title"
                className="font-display text-xl sm:text-2xl font-extrabold text-[var(--text)] leading-snug"
              >
                {selectedNotification.title[language]}
              </h2>

              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-secondary)]">
                <MapPin className="w-4 h-4 text-[var(--amber)] shrink-0" aria-hidden="true" />
                <span>{selectedNotification.location[language]}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeNotificationReader}
            aria-label={t.global.close}
            className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-[var(--text-secondary)] shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Full Readable Body */}
        <div className="space-y-4 border-t border-[var(--border-hairline)] pt-5">
          <div className="space-y-2 max-w-[65ch]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-readable-muted)]">
              {t.notifications.whatHappened}
            </h3>
            <p className="text-base sm:text-lg leading-relaxed text-[var(--text)] font-medium">
              {selectedNotification.summary[language]}
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
              {selectedNotification.details[language]}
            </p>
          </div>

          {/* Safety Action Box (no thick border-l-4; subtle surface + hairline) */}
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--deep-blue)]/50 p-4 sm:p-5 space-y-2">
            <h3 className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text)]">
              <ShieldCheck className="w-4 h-4 text-[var(--amber)] shrink-0" aria-hidden="true" />
              <span>{t.notifications.safetyActionTitle}</span>
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
              {selectedNotification.safetyAction[language]}
            </p>
          </div>

          <p className="text-xs text-[var(--text-readable-muted)]">
            {t.notifications.sourceRegionLabel(selectedNotification.source)}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSpeakNotification}
              aria-pressed={readAloud.isSpeaking}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-xs sm:text-sm font-semibold text-[var(--text)] whitespace-nowrap"
            >
              {readAloud.isSpeaking ? (
                <VolumeX className="w-4 h-4 text-[var(--amber)]" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-[var(--amber)]" aria-hidden="true" />
              )}
              <span>
                {readAloud.isSpeaking ? t.global.stopReading : t.global.readAloud}
              </span>
            </button>

            <button
              type="button"
              onClick={handleOpenSafetyGuide}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[var(--amber)] hover:bg-[var(--accent-teal-hover)] text-[var(--on-accent)] text-xs sm:text-sm font-bold whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>{t.notifications.openSafetyGuide}</span>
            </button>

            {selectedNotification.sourceUrl && isOnline && (
              <a
                href={selectedNotification.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-xs sm:text-sm font-semibold text-[var(--text)] whitespace-nowrap"
              >
                <span>{t.notifications.openOfficialLink}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={closeNotificationReader}
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-xs sm:text-sm font-bold text-[var(--text)] whitespace-nowrap"
          >
            {t.global.close}
          </button>
        </div>
      </div>
    </div>
  );
};
