import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getSeveritySurfaceStyle, HazardGlyph } from './NotificationShared';

export const DisasterToastPopup: React.FC = () => {
  const {
    activeToastNotification,
    language,
    t,
    openNotificationReader,
    dismissToastNotification,
  } = useApp();

  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!activeToastNotification || paused) return;
    const timer = window.setTimeout(() => {
      dismissToastNotification();
    }, 12_000);
    return () => window.clearTimeout(timer);
  }, [activeToastNotification, paused, dismissToastNotification]);

  if (!activeToastNotification) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`${t.notifications.popupKicker}: ${activeToastNotification.title[language]}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="fixed bottom-20 lg:bottom-6 left-3 sm:left-6 right-3 sm:right-auto sm:max-w-[340px] z-40 rounded-xl border border-[var(--border-hairline)] bg-[var(--navy)] text-[var(--text)] shadow-lg px-3 py-2 flex items-center gap-2.5 transition-all duration-200"
    >
      <span
        className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${getSeveritySurfaceStyle(
          activeToastNotification.severity
        )}`}
      >
        <HazardGlyph
          hazard={activeToastNotification.hazard}
          className="w-3.5 h-3.5"
        />
      </span>

      <button
        type="button"
        onClick={() => openNotificationReader(activeToastNotification.id)}
        className="flex-1 min-w-0 text-left py-1 text-xs sm:text-sm font-bold text-[var(--text)] hover:text-[var(--amber)] leading-snug line-clamp-2 transition-colors"
      >
        {activeToastNotification.title[language]}
      </button>

      <button
        type="button"
        onClick={dismissToastNotification}
        aria-label={t.notifications.dismissPopup}
        title={t.notifications.dismissPopup}
        className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--deep-blue)] shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
};
