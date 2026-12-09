import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  AlertCircle,
  AlertTriangle,
  Backpack,
  BookCheck,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudOff,
  Contrast,
  LogOut,
  Menu,
  Mic,
  MicOff,
  Phone,
  RefreshCw,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PageId } from '../types';
import { BrandShield } from './BrandShield';
import { NotificationBarMenu } from './notifications/NotificationBarMenu';

const NAV_ITEMS: PageId[] = [
  'prepare',
  'hazard',
  'checklist',
  'kit',
  'contacts',
  'sources',
];

const NAV_ICONS: Record<PageId, React.ComponentType<{ className?: string }>> = {
  prepare: Shield,
  hazard: AlertTriangle,
  checklist: CheckSquare,
  kit: Backpack,
  contacts: Phone,
  sources: BookCheck,
};

export const SOSHoldButton: React.FC<{
  compact?: boolean;
}> = ({ compact = false }) => {
  const { t, sosGestures, openSos } = useApp();
  const [progress, setProgress] = useState(0);
  const holdingRef = useRef(false);
  const startRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const cancelHold = useCallback(() => {
    holdingRef.current = false;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setProgress(0);
  }, []);

  const tick = useCallback(() => {
    if (!holdingRef.current) return;
    const elapsed = Date.now() - startRef.current;
    const ratio = Math.min(1, elapsed / 2000);
    setProgress(ratio);
    if (ratio >= 1) {
      cancelHold();
      openSos('2-second hold');
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [cancelHold, openSos]);

  const startHold = () => {
    if (!sosGestures.hold2s) {
      openSos('SOS button tap');
      return;
    }
    holdingRef.current = true;
    startRef.current = Date.now();
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleRelease = () => {
    if (holdingRef.current) {
      const elapsed = Date.now() - startRef.current;
      cancelHold();
      if (elapsed < 350) {
        openSos('SOS button tap');
      }
    }
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={handleRelease}
      onPointerLeave={cancelHold}
      onPointerCancel={cancelHold}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openSos('SOS button keyboard');
        }
      }}
      aria-label={`${t.global.sos} — ${t.global.sosHoldHint}`}
      title={t.global.sosHoldHint}
      className={`relative inline-flex items-center justify-center gap-2 rounded-full bg-[var(--rose)] hover:bg-[var(--status-red-hover)] text-[var(--on-accent)] font-extrabold shadow-lg transition-transform active:scale-95 whitespace-nowrap shrink-0 min-h-[48px] ${
        compact ? 'min-w-[48px] px-3.5' : 'px-5 py-2.5'
      }`}
    >
      {progress > 0 && (
        <svg
          className="w-6 h-6 -rotate-90 shrink-0"
          viewBox="0 0 40 40"
          aria-hidden="true"
        >
          <circle
            cx="20"
            cy="20"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="4"
          />
          <circle
            cx="20"
            cy="20"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
      )}
      <span className="text-sm tracking-wide">{t.global.sos}</span>
      {progress > 0 && (
        <span className="sr-only">{Math.round(progress * 100)}%</span>
      )}
    </button>
  );
};

export const TopBar: React.FC = () => {
  const {
    activePage,
    setActivePage,
    language,
    setLanguage,
    t,
    textScale,
    cycleTextScale,
    highContrast,
    setHighContrast,
    reducedMotion,
    setReducedMotion,
    setPanicMode,
    isOnline,
    readAloud,
    voiceControl,
    syncUser,
    syncStatus,
    isSigningIn,
    syncNotice,
    signInForSync,
    signOutSync,
    syncNow,
  } = useApp();

  const [utilityBarOpen, setUtilityBarOpen] = useState(true);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const a11yContainerRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!a11yOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!a11yContainerRef.current?.contains(target)) {
        setA11yOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setA11yOpen(false);
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [a11yOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!mobileMenuRef.current?.contains(target)) {
        setMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const showUtilityBar = () => {
    setUtilityBarOpen(true);
  };

  const renderAccessibilityPanel = (panelId: string) => (
    <div
      id={panelId}
      role="region"
      aria-label={t.global.accessibility}
      className="absolute left-3 right-3 top-full mt-2 sm:left-auto sm:right-0 sm:w-80 z-50 rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)] p-4 shadow-xl space-y-4 text-[var(--text)] max-h-[calc(100vh-9rem)] overflow-y-auto"
    >
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-hairline)]">
        <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--text)]">
          <Accessibility className="w-4 h-4 text-[var(--amber)]" aria-hidden="true" />
          <span>{t.global.accessibility}</span>
        </span>
        <button
          type="button"
          onClick={() => setA11yOpen(false)}
          aria-label={t.global.close}
          className="inline-flex items-center justify-center min-h-[36px] min-w-[36px] rounded-lg hover:bg-[var(--deep-blue)] text-[var(--text-secondary)]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Language */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-[var(--text-secondary)]">
          {t.global.languageLabel}
        </span>
        <div
          role="group"
          aria-label={t.global.languageLabel}
          className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] p-0.5"
        >
          <button
            type="button"
            onClick={() => setLanguage('en')}
            aria-pressed={language === 'en'}
            className={`min-h-[40px] px-3 rounded-md text-xs font-bold whitespace-nowrap transition-colors ${
              language === 'en'
                ? 'bg-[var(--amber)] text-[var(--on-accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLanguage('hi')}
            aria-pressed={language === 'hi'}
            className={`min-h-[40px] px-3 rounded-md text-xs font-bold whitespace-nowrap transition-colors ${
              language === 'hi'
                ? 'bg-[var(--amber)] text-[var(--on-accent)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
            }`}
          >
            हिन्दी
          </button>
        </div>
      </div>

      {/* Text Size */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-[var(--text-secondary)]">
          {t.global.textSize}
        </span>
        <div
          role="group"
          aria-label={t.global.textSize}
          className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] p-0.5"
        >
          <button
            type="button"
            onClick={() => cycleTextScale('down')}
            aria-label="Decrease text size"
            className={`min-h-[40px] min-w-[40px] px-2.5 rounded-md text-xs font-semibold ${
              textScale === 'base'
                ? 'bg-[var(--deep-blue)] text-[var(--text)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            A-
          </button>
          <button
            type="button"
            onClick={() => cycleTextScale('reset')}
            aria-label="Default text size (18px)"
            className={`min-h-[40px] min-w-[40px] px-2.5 rounded-md text-xs font-semibold ${
              textScale === 'lg'
                ? 'bg-[var(--deep-blue)] text-[var(--text)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            A
          </button>
          <button
            type="button"
            onClick={() => cycleTextScale('up')}
            aria-label="Increase text size"
            className={`min-h-[40px] min-w-[40px] px-2.5 rounded-md text-xs font-semibold ${
              textScale === 'xl'
                ? 'bg-[var(--deep-blue)] text-[var(--text)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            A+
          </button>
        </div>
      </div>

      {/* Read Aloud & Voice Control */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={readAloud.readVisiblePage}
          aria-pressed={readAloud.isSpeaking}
          className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-colors ${
            readAloud.isSpeaking
              ? 'bg-[var(--amber)] text-[var(--on-accent)] border-[var(--amber)]'
              : 'bg-[var(--night)] text-[var(--text)] border-[var(--border-hairline)] hover:bg-[var(--deep-blue)]'
          }`}
        >
          {readAloud.isSpeaking ? (
            <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>
            {readAloud.isSpeaking ? t.global.stopReading : t.global.readAloud}
          </span>
        </button>

        <button
          type="button"
          onClick={voiceControl.toggle}
          aria-pressed={voiceControl.isListening}
          disabled={!voiceControl.isSupported}
          className={`w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-55 ${
            voiceControl.isListening
              ? 'bg-[var(--rose)] text-[var(--on-accent)] border-[var(--rose)]'
              : 'bg-[var(--night)] text-[var(--text)] border-[var(--border-hairline)] hover:bg-[var(--deep-blue)]'
          }`}
        >
          {voiceControl.isListening ? (
            <MicOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <Mic className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>
            {voiceControl.isListening
              ? t.global.voiceControlStop
              : t.global.voiceControl}
          </span>
        </button>

        {!voiceControl.isSupported ? (
          <p className="text-[11px] text-[var(--status-amber-text)] leading-snug">
            {t.global.voiceControlUnsupported}
          </p>
        ) : voiceControl.errorReason === 'denied' ? (
          <p className="text-[11px] text-[var(--status-red-text)] leading-snug">
            {t.global.voiceControlDenied}
          </p>
        ) : (
          <p className="text-[11px] text-[var(--text-readable-muted)] leading-snug">
            {t.global.voiceControlHint}
          </p>
        )}

        {voiceControl.isListening && (
          <p
            aria-live="polite"
            className="text-[11px] font-semibold text-[var(--status-ok-text)] leading-snug"
          >
            {voiceControl.lastAction || voiceControl.lastTranscript
              ? `${t.global.voiceLastCommand}: ${
                  voiceControl.lastAction || voiceControl.lastTranscript
                }`
              : t.global.voiceControlListening}
          </p>
        )}
      </div>

      {/* High Contrast & Reduce Motion */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setHighContrast(!highContrast)}
          aria-pressed={highContrast}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-colors ${
            highContrast
              ? 'bg-[var(--text)] text-[var(--navy)] border-[var(--text)]'
              : 'bg-[var(--night)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:bg-[var(--deep-blue)]'
          }`}
        >
          <Contrast className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.global.highContrast}</span>
        </button>

        <button
          type="button"
          onClick={() => setReducedMotion(!reducedMotion)}
          aria-pressed={reducedMotion}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-2.5 rounded-xl border text-xs font-semibold whitespace-nowrap transition-colors ${
            reducedMotion
              ? 'bg-[var(--amber)] text-[var(--on-accent)] border-[var(--amber)]'
              : 'bg-[var(--night)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:bg-[var(--deep-blue)]'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.global.reduceMotion}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Strict 3-Zone Top Bar Contract */}
      <header
        ref={mobileMenuRef}
        className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--navy)]/95 backdrop-blur-md"
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 h-14 lg:h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
          {/* Zone 1: Mobile Menu Toggle + Single-line Brand Title */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 lg:flex-initial">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-jump-menu"
              aria-label={t.global.menuLabel}
              title={t.global.menuLabel}
              className={`lg:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border transition-colors shrink-0 ${
                mobileMenuOpen
                  ? 'border-[var(--amber)] bg-[var(--amber)] text-[var(--on-accent)]'
                  : 'border-[var(--border-hairline)] bg-[var(--night)] text-[var(--text)] hover:bg-[var(--deep-blue)]'
              }`}
            >
              {mobileMenuOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePage('prepare');
                setMobileMenuOpen(false);
              }}
              className="inline-flex items-center gap-2 text-left min-w-0 min-h-[44px]"
            >
              <BrandShield className="w-7 h-7 shrink-0" />
              <span className="font-display font-bold text-sm sm:text-base lg:text-lg text-[var(--text)] truncate max-w-[130px] sm:max-w-[210px] lg:max-w-none whitespace-nowrap">
                {t.appName}
              </span>
            </button>
          </div>

          {/* Zone 2: Desktop single-line nav links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-6"
          >
            {NAV_ITEMS.map((pageId) => {
              const active = activePage === pageId;
              return (
                <button
                  key={pageId}
                  type="button"
                  onClick={() => setActivePage(pageId)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[44px] px-1 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'border-[var(--amber)] text-[var(--amber)]'
                      : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text)]'
                  }`}
                >
                  {t.nav[pageId]}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Tools button (only when utility bar is hidden) + Notification Bar + SOS Button */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!utilityBarOpen && (
              <button
                type="button"
                onClick={showUtilityBar}
                aria-expanded={false}
                aria-controls="workspace-utility-bar"
                aria-label={t.global.showBar}
                title={t.global.showBar}
                className="inline-flex items-center gap-1 sm:gap-1.5 min-h-[40px] px-2.5 sm:px-3 rounded-lg border border-[var(--amber)]/50 bg-[var(--deep-blue)] text-[var(--text)] hover:bg-[var(--amber)] hover:text-[var(--on-accent)] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                <span>{t.global.showBar}</span>
                <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
              </button>
            )}

            <NotificationBarMenu />

            <div className="hidden lg:block">
              <SOSHoldButton />
            </div>
            <div className="lg:hidden">
              <SOSHoldButton compact />
            </div>
          </div>
        </div>

        {/* Mobile Menu Section for Jumping Between Menus */}
        {mobileMenuOpen && (
          <nav
            id="mobile-jump-menu"
            aria-label={t.global.menuLabel}
            className="lg:hidden border-t border-[var(--border-hairline)] bg-[var(--navy)] px-3 py-3 shadow-lg"
          >
            <div className="max-w-6xl mx-auto space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-readable-muted)] px-1">
                {t.global.menuSectionTitle}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {NAV_ITEMS.map((pageId) => {
                  const active = activePage === pageId;
                  const Icon = NAV_ICONS[pageId];
                  return (
                    <button
                      key={pageId}
                      type="button"
                      onClick={() => {
                        setActivePage(pageId);
                        setMobileMenuOpen(false);
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={`inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-bold text-left transition-colors ${
                        active
                          ? 'border-[var(--amber)] bg-[var(--amber)] text-[var(--on-accent)]'
                          : 'border-[var(--border-hairline)] bg-[var(--night)] text-[var(--text)] hover:bg-[var(--deep-blue)]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{t.nav[pageId]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>
        )}
      </header>

      {/* Collapsible Workspace Utility Bar (Region/Sync + Wifi + Accessibility + Panic Mode) */}
      {utilityBarOpen && (
        <div
          id="workspace-utility-bar"
          className="relative z-20 border-b border-[var(--border-hairline)] bg-[var(--navy)]/85 backdrop-blur-sm"
        >
          <div className="max-w-6xl mx-auto px-3 sm:px-4 lg:px-6 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2 text-xs text-[var(--text-readable-muted)]">
              {/* Optional Cross-Device Sync Controls */}
              {!syncUser ? (
                <div className="inline-flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={signInForSync}
                    disabled={!isOnline || isSigningIn}
                    title={!isOnline ? t.sync.needsInternetSync : t.sync.localOnly}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] disabled:opacity-60 text-xs font-semibold text-[var(--text)] whitespace-nowrap shrink-0 transition-colors"
                  >
                    {isSigningIn ? (
                      <RefreshCw className="w-4 h-4 text-[var(--amber)] animate-spin shrink-0" aria-hidden="true" />
                    ) : (
                      <Cloud className="w-4 h-4 text-[var(--amber)] shrink-0" aria-hidden="true" />
                    )}
                    <span>{isSigningIn ? t.sync.signingIn : t.sync.signInBtn}</span>
                  </button>
                  {syncNotice && (
                    <span
                      role="status"
                      className="text-xs font-medium text-[var(--text-readable-muted)]"
                    >
                      {syncNotice}
                    </span>
                  )}
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={syncNow}
                    disabled={!isOnline || syncStatus === 'syncing'}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] disabled:opacity-70 text-xs font-semibold text-[var(--text)] whitespace-nowrap shrink-0 transition-colors"
                  >
                    {syncStatus === 'syncing' ? (
                      <RefreshCw className="w-4 h-4 text-[var(--amber)] animate-spin shrink-0" aria-hidden="true" />
                    ) : syncStatus === 'synced' ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--status-ok-text)] shrink-0" aria-hidden="true" />
                    ) : syncStatus === 'offline' ? (
                      <CloudOff className="w-4 h-4 text-[var(--status-amber-text)] shrink-0" aria-hidden="true" />
                    ) : (
                      <Cloud className="w-4 h-4 text-[var(--amber)] shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {syncStatus === 'syncing'
                        ? t.sync.syncing
                        : syncStatus === 'synced'
                          ? t.sync.synced
                          : syncStatus === 'offline'
                            ? t.sync.needsInternetSync
                            : syncStatus === 'error'
                              ? t.sync.syncError
                              : t.sync.syncNowBtn}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={signOutSync}
                    aria-label={t.sync.signOutBtn}
                    title={`${t.sync.signOutBtn}${syncUser.email ? ` (${syncUser.email})` : ''}`}
                    className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-[var(--text-secondary)] hover:text-[var(--text)] shrink-0"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* Compact Hide Bar button inline with Sync row on mobile */}
              <button
                type="button"
                onClick={() => {
                  setUtilityBarOpen(false);
                  setA11yOpen(false);
                }}
                aria-label={t.global.hideBar}
                title={t.global.hideBar}
                className="sm:hidden inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--deep-blue)] shrink-0"
              >
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Live Wifi Sign + Voice Status + Accessibility + Panic Mode + Desktop Hide Bar */}
            <div className="w-full sm:w-auto flex flex-wrap items-center justify-between sm:justify-end gap-1.5 sm:gap-2">
              <span
                role="status"
                aria-label={isOnline ? t.global.online : t.global.offline}
                title={isOnline ? t.global.online : t.global.offline}
                className={`inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border transition-colors shrink-0 ${
                  isOnline
                    ? 'border-[var(--status-ok-text)]/35 bg-[var(--status-ok-bg)] text-[var(--status-ok-text)]'
                    : 'border-[var(--status-red-border)] bg-[var(--status-red-bg)] text-[var(--rose)]'
                }`}
              >
                <Wifi className="w-4 h-4" aria-hidden="true" />
              </span>

              {voiceControl.isListening && (
                <button
                  type="button"
                  onClick={voiceControl.stop}
                  title={t.global.voiceControlStop}
                  aria-label={t.global.voiceControlStop}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-2 sm:px-2.5 rounded-lg border border-[var(--rose)] bg-[var(--status-red-bg)] text-[var(--status-red-text)] text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
                >
                  <Mic className="w-3.5 h-3.5 animate-pulse shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline max-w-[140px] truncate">
                    {voiceControl.lastAction || t.global.voiceControlListening}
                  </span>
                </button>
              )}

              <div className="sm:relative" ref={a11yContainerRef}>
                <button
                  type="button"
                  onClick={() => setA11yOpen((prev) => !prev)}
                  aria-expanded={a11yOpen}
                  aria-controls="accessibility-popover"
                  aria-label={t.global.accessibility}
                  className={`inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 sm:px-3.5 rounded-lg border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    a11yOpen
                      ? 'bg-[var(--amber)] text-[var(--on-accent)] border-[var(--amber)]'
                      : 'bg-[var(--night)] text-[var(--text)] border-[var(--border-hairline)] hover:bg-[var(--deep-blue)]'
                  }`}
                >
                  <Accessibility className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.global.accessibility}</span>
                  <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
                {a11yOpen && renderAccessibilityPanel('accessibility-popover')}
              </div>

              <button
                type="button"
                onClick={() => setPanicMode(true)}
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-2.5 sm:px-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] text-xs font-semibold text-[var(--text)] hover:bg-[var(--deep-blue)] whitespace-nowrap shrink-0"
              >
                <AlertCircle
                  className="w-4 h-4 text-[var(--amber)] shrink-0"
                  aria-hidden="true"
                />
                <span>{t.global.panicMode}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setUtilityBarOpen(false);
                  setA11yOpen(false);
                }}
                aria-label={t.global.hideBar}
                title={t.global.hideBar}
                className="hidden sm:inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--deep-blue)] shrink-0"
              >
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {readAloud.unsupportedNotice && (
            <div className="max-w-6xl mx-auto px-4 lg:px-6 pb-2.5 flex items-center justify-between gap-3 text-xs text-[var(--status-amber-text)]">
              <span>{t.global.speechUnsupported}</span>
              <button
                type="button"
                onClick={readAloud.dismissUnsupported}
                className="underline font-semibold min-h-[36px]"
              >
                {t.global.close}
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
};
