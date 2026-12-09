import React from 'react';
import {
  AlertTriangle,
  Backpack,
  BookCheck,
  CheckSquare,
  Phone,
  Shield,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PageId } from '../types';

const TAB_CONFIG: Array<{
  id: PageId;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'prepare', icon: Shield },
  { id: 'hazard', icon: AlertTriangle },
  { id: 'checklist', icon: CheckSquare },
  { id: 'kit', icon: Backpack },
  { id: 'contacts', icon: Phone },
  { id: 'sources', icon: BookCheck },
];

export const MobileBottomNav: React.FC = () => {
  const { activePage, setActivePage, t } = useApp();

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-hairline)] bg-[var(--navy)]/95 backdrop-blur-md"
    >
      <div className="grid grid-cols-6 items-center h-16 px-1">
        {TAB_CONFIG.map(({ id, icon: Icon }) => {
          const active = activePage === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActivePage(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center min-h-[48px] px-0.5 text-center transition-colors ${
                active
                  ? 'text-[var(--amber)] font-bold'
                  : 'text-[var(--text-readable-muted)] font-medium'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="mt-1 text-[10px] leading-none truncate max-w-full sm:hidden">
                {t.navShort[id]}
              </span>
              <span className="mt-1 text-[11px] leading-none truncate max-w-full hidden sm:inline">
                {t.nav[id]}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
