import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CheckCheck, RefreshCw, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HAZARD_META } from '../../data/i18n';
import {
  formatAlertTimestamp,
  getSeveritySurfaceStyle,
  getSeverityTextColor,
  HazardGlyph,
} from './NotificationShared';

export const NotificationBarMenu: React.FC = () => {
  const {
    notifications,
    unreadNotificationCount,
    isCheckingNotifications,
    isOnline,
    language,
    t,
    openNotificationReader,
    markAllNotificationsRead,
    checkForDisasterNotifications,
  } = useApp();

  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const visibleItems = useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter((item) => !item.read);
    }
    return notifications;
  }, [notifications, filter]);

  return (
    <div className="relative shrink-0" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls="disaster-notification-bar-panel"
        aria-label={`${t.notifications.barLabel}${
          unreadNotificationCount > 0 ? ` (${unreadNotificationCount})` : ''
        }`}
        title={t.notifications.panelTitle}
        className={`relative inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors shrink-0 ${
          open
            ? 'border-[var(--amber)] bg-[var(--amber)] text-[var(--on-accent)]'
            : unreadNotificationCount > 0
              ? 'border-[var(--status-red-border)] bg-[var(--status-red-bg)] text-[var(--status-red-text)] hover:bg-[var(--deep-blue)]'
              : 'border-[var(--border-hairline)] bg-[var(--night)] text-[var(--text)] hover:bg-[var(--deep-blue)]'
        }`}
      >
        <Bell className="w-4 h-4 shrink-0" aria-hidden="true" />
        {unreadNotificationCount > 0 && (
          <span
            className={`absolute -top-1 -right-1 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold tabular-nums leading-none ${
              open
                ? 'bg-[var(--on-accent)] text-[var(--amber)]'
                : 'bg-[var(--rose)] text-[var(--on-accent)]'
            }`}
          >
            {unreadNotificationCount}
          </span>
        )}
      </button>

      {open && (
        <div
          id="disaster-notification-bar-panel"
          role="region"
          aria-label={t.notifications.panelTitle}
          className="fixed sm:absolute right-2 sm:right-0 top-14 sm:top-full sm:mt-2 z-50 w-[calc(100vw-1rem)] sm:w-[410px] max-h-[75vh] flex flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)] text-[var(--text)] shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[var(--text)] truncate">
                {t.notifications.panelTitle}
              </h2>
              <p className="text-xs text-[var(--text-readable-muted)] tabular-nums">
                {unreadNotificationCount > 0
                  ? t.notifications.unreadCount(unreadNotificationCount)
                  : t.notifications.allCaughtUp}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => void checkForDisasterNotifications()}
                disabled={!isOnline || isCheckingNotifications}
                title={t.notifications.checkUpdates}
                aria-label={t.notifications.checkUpdates}
                className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] disabled:opacity-50 text-[var(--text-secondary)] transition-colors"
              >
                <RefreshCw
                  className={`w-4 h-4 ${
                    isCheckingNotifications ? 'animate-spin text-[var(--amber)]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.global.close}
                className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg hover:bg-[var(--deep-blue)] text-[var(--text-secondary)]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Filter & Mark All Read Bar */}
          <div className="px-4 py-2 border-b border-[var(--border-hairline)] bg-[var(--night)]/70 flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 p-0.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--navy)]">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                  filter === 'all'
                    ? 'bg-[var(--amber)] text-[var(--on-accent)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {t.notifications.filterAll} ({notifications.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter('unread')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors ${
                  filter === 'unread'
                    ? 'bg-[var(--amber)] text-[var(--on-accent)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                }`}
              >
                {t.notifications.filterUnread} ({unreadNotificationCount})
              </button>
            </div>

            {unreadNotificationCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-[var(--amber)] hover:bg-[var(--deep-blue)] whitespace-nowrap"
              >
                <CheckCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.notifications.markAllRead}</span>
              </button>
            )}
          </div>

          {!isOnline && (
            <div className="px-4 py-2 border-b border-[var(--border-hairline)] bg-[var(--status-amber-bg)] text-xs font-medium text-[var(--status-amber-text)]">
              {t.notifications.offlineNotice}
            </div>
          )}

          {/* Stored Notifications List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)]">
            {visibleItems.length === 0 ? (
              <div className="px-5 py-10 text-center space-y-3">
                <p className="text-sm text-[var(--text-readable-muted)]">
                  {filter === 'unread'
                    ? t.notifications.emptyUnread
                    : t.notifications.emptyAll}
                </p>
                {isOnline && (
                  <button
                    type="button"
                    onClick={() => void checkForDisasterNotifications()}
                    disabled={isCheckingNotifications}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-lg bg-[var(--amber)] text-[var(--on-accent)] text-xs font-bold whitespace-nowrap"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        isCheckingNotifications ? 'animate-spin' : ''
                      }`}
                      aria-hidden="true"
                    />
                    <span>{t.notifications.checkUpdates}</span>
                  </button>
                )}
              </div>
            ) : (
              visibleItems.map((item) => {
                const hazardLabel =
                  HAZARD_META[item.hazard]?.[language] ?? item.hazard;
                const severityLabel = t.notifications.severities[item.severity];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      openNotificationReader(item.id);
                      setOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors hover:bg-[var(--deep-blue)]/65 ${
                      !item.read ? 'bg-[var(--deep-blue)]/35' : ''
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${getSeveritySurfaceStyle(
                        item.severity
                      )}`}
                    >
                      <HazardGlyph hazard={item.hazard} className="w-4 h-4" />
                    </span>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span
                          className={`font-bold truncate ${getSeverityTextColor(
                            item.severity
                          )}`}
                        >
                          {hazardLabel} · {severityLabel}
                        </span>
                        <span className="text-[var(--text-readable-muted)] tabular-nums whitespace-nowrap shrink-0">
                          {formatAlertTimestamp(item.occurredAt, language)}
                        </span>
                      </div>

                      <p
                        className={`text-sm leading-snug line-clamp-2 ${
                          !item.read
                            ? 'font-bold text-[var(--text)]'
                            : 'font-semibold text-[var(--text-secondary)]'
                        }`}
                      >
                        {item.title[language]}
                      </p>

                      <p className="text-xs text-[var(--text-readable-muted)] line-clamp-2">
                        {item.summary[language]}
                      </p>

                      <div className="flex items-center gap-2 text-[11px] text-[var(--text-readable-muted)] pt-0.5">
                        {!item.read && (
                          <>
                            <span className="font-bold text-[var(--rose)]">
                              {t.notifications.unreadTag}
                            </span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span className="truncate">{item.source}</span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
