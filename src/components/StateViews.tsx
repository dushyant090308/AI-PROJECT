import React from 'react';
import { AlertTriangle, Inbox, RefreshCw, WifiOff } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LoadingState: React.FC<{ label?: string }> = ({ label }) => {
  const { t } = useApp();
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 p-6 space-y-4"
    >
      <p className="text-sm font-medium text-[var(--text-readable-muted)]">
        {label ?? t.global.loadingText}
      </p>
      <div className="space-y-3" aria-hidden="true">
        <div className="h-12 rounded-lg bg-[var(--deep-blue)]/70" />
        <div className="h-12 rounded-lg bg-[var(--deep-blue)]/50" />
        <div className="h-12 rounded-lg bg-[var(--deep-blue)]/35" />
      </div>
    </div>
  );
};

export const ErrorState: React.FC<{
  onRetry?: () => void;
  title?: string;
  body?: string;
}> = ({ onRetry, title, body }) => {
  const { t, retryLoad } = useApp();
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[var(--status-amber-border)] bg-[var(--status-amber-bg)] p-6 space-y-4"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className="w-6 h-6 shrink-0 text-[var(--status-amber-text)] mt-0.5"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-[var(--status-amber-text)]">
            {title ?? t.global.errorTitle}
          </h3>
          <p className="text-sm text-[var(--text)]">
            {body ?? t.global.errorBody}
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={onRetry ?? retryLoad}
        className="button text-sm"
      >
        <RefreshCw className="w-4 h-4" aria-hidden="true" />
        <span>{t.global.retry}</span>
      </button>
    </div>
  );
};

export const EmptyState: React.FC<{
  title?: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, body, actionLabel, onAction }) => {
  const { t } = useApp();
  return (
    <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 p-8 text-center space-y-3">
      <div className="mx-auto w-12 h-12 rounded-full bg-[var(--deep-blue)] flex items-center justify-center">
        <Inbox
          className="w-6 h-6 text-[var(--amber)]"
          aria-hidden="true"
        />
      </div>
      <h3 className="text-lg font-semibold text-[var(--text)]">
        {title ?? t.global.emptyTitle}
      </h3>
      <p className="text-sm text-[var(--text-readable-muted)] max-w-md mx-auto">
        {body ?? t.global.emptyBody}
      </p>
      {actionLabel && onAction && (
        <div className="pt-2">
          <button type="button" onClick={onAction} className="button text-sm">
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
};

export const NeedsInternetNotice: React.FC<{ message: string }> = ({
  message,
}) => {
  const { t } = useApp();
  return (
    <div
      role="status"
      className="rounded-2xl border border-[var(--status-amber-border)] bg-[var(--status-amber-bg)] px-4 py-3.5 flex items-start gap-3"
    >
      <WifiOff
        className="w-5 h-5 shrink-0 text-[var(--status-amber-text)] mt-0.5"
        aria-hidden="true"
      />
      <div className="space-y-0.5">
        <p className="text-sm font-semibold text-[var(--status-amber-text)]">
          {t.global.needsInternet}
        </p>
        <p className="text-sm text-[var(--text)]">{message}</p>
      </div>
    </div>
  );
};
