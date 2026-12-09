import React from 'react';
import {
  Activity,
  AlertOctagon,
  Flame,
  Mountain,
  Waves,
  Wind,
} from 'lucide-react';
import type { HazardId, Language, NotificationSeverity } from '../../types';

export function HazardGlyph({
  hazard,
  className = 'w-4 h-4',
}: {
  hazard: HazardId;
  className?: string;
}) {
  switch (hazard) {
    case 'earthquake':
      return <Activity className={className} aria-hidden="true" />;
    case 'flood':
      return <Waves className={className} aria-hidden="true" />;
    case 'cyclone':
      return <Wind className={className} aria-hidden="true" />;
    case 'landslide':
      return <Mountain className={className} aria-hidden="true" />;
    case 'fire':
      return <Flame className={className} aria-hidden="true" />;
    default:
      return <AlertOctagon className={className} aria-hidden="true" />;
  }
}

export function getSeverityTextColor(severity: NotificationSeverity): string {
  switch (severity) {
    case 'severe':
      return 'text-[var(--status-red-text)]';
    case 'warning':
      return 'text-[var(--status-amber-text)]';
    case 'watch':
      return 'text-[var(--amber)]';
    default:
      return 'text-[var(--text-readable-muted)]';
  }
}

export function getSeveritySurfaceStyle(severity: NotificationSeverity): string {
  switch (severity) {
    case 'severe':
      return 'bg-[var(--status-red-bg)] text-[var(--status-red-text)] border-[var(--status-red-border)]';
    case 'warning':
      return 'bg-[var(--status-amber-bg)] text-[var(--status-amber-text)] border-[var(--status-amber-border)]';
    case 'watch':
      return 'bg-[var(--deep-blue)] text-[var(--amber)] border-[var(--amber)]/35';
    default:
      return 'bg-[var(--night)] text-[var(--text-secondary)] border-[var(--border-hairline)]';
  }
}

export function formatAlertTimestamp(iso: string, language: Language): string {
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return iso;
    return new Intl.DateTimeFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    }).format(dt);
  } catch {
    return iso;
  }
}
