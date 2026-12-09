import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const BackToPrepareButton: React.FC = () => {
  const { setActivePage, t } = useApp();

  return (
    <button
      type="button"
      onClick={() => setActivePage('prepare')}
      aria-label={`${t.global.backToPrepare} — ${t.nav.prepare}`}
      className="absolute top-2.5 left-2.5 sm:top-3 sm:left-4 z-10 inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--navy)]/95 hover:bg-[var(--deep-blue)] text-xs font-bold text-[var(--amber)] whitespace-nowrap shadow-xs transition-colors"
    >
      <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{t.global.backToPrepare}</span>
    </button>
  );
};
