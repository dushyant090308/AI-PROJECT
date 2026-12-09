import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TopBar } from './components/TopBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PanicModeOverlay } from './components/PanicModeOverlay';
import { SOSSheet } from './components/SOSSheet';
import { DisasterToastPopup } from './components/notifications/DisasterToastPopup';
import { NotificationReaderModal } from './components/notifications/NotificationReaderModal';
import { PreparePage } from './pages/PreparePage';
import { HazardPage } from './pages/HazardPage';
import { ChecklistPage } from './pages/ChecklistPage';
import { KitPage } from './pages/KitPage';
import { ContactsPage } from './pages/ContactsPage';
import { SourcesPage } from './pages/SourcesPage';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[var(--night)] text-[var(--text)] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)] p-6 space-y-4 text-center">
            <h1 className="font-display text-2xl font-bold title">
              Stay Calm · Recovery Mode
            </h1>
            <p className="text-sm text-[var(--text-readable-muted)]">
              Something interrupted this screen. Your offline checklist, emergency kit, and contacts remain saved on this device.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="button text-sm"
              >
                Reload App
              </button>
              <a
                href="tel:112"
                className="inline-flex items-center justify-center min-h-[48px] px-5 rounded-full bg-[var(--rose)] text-[var(--on-accent)] text-sm font-extrabold"
              >
                Call 112
              </a>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const WorkspaceShell: React.FC = () => {
  const { activePage, liveAnnouncement, dbReady } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text)] relative">
      {/* Parallax Depth Layers: Softly blurred Calm Blue pastel map */}
      <div className="backdrop" aria-hidden="true">
        <svg
          className="calm-map-svg"
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Ocean / Sea wash */}
          <rect width="1200" height="800" fill="#D5E4F4" />
          {/* Bay of Bengal & Arabian Sea subtle depth */}
          <ellipse cx="260" cy="610" rx="300" ry="260" fill="#C4DAF1" opacity="0.7" />
          <ellipse cx="940" cy="610" rx="320" ry="270" fill="#C6DCF2" opacity="0.75" />
          {/* Northern plains & Eurasian landmass top sweep */}
          <path
            d="M-40,-40 L1240,-40 L1240,360 C1140,340 1050,310 960,295 C885,280 845,355 785,405 C730,450 675,545 615,675 C592,722 560,725 538,670 C495,565 445,470 390,415 C340,365 255,345 180,310 C110,275 40,260 -40,280 Z"
            fill="#F3EEE1"
          />
          {/* Subtle northern mountain / Gangetic ridge shading */}
          <path
            d="M240,85 C390,55 565,95 725,135 C865,170 1020,165 1180,145 L1180,260 C1025,250 885,220 740,210 C595,200 420,190 265,205 Z"
            fill="#E7DFCD"
            opacity="0.75"
          />
          {/* Subtle central Deccan terrain */}
          <ellipse cx="585" cy="435" rx="145" ry="175" fill="#ECE5D4" opacity="0.8" />
          {/* Coastal warmth & subtle road/river hints */}
          <ellipse cx="595" cy="245" rx="190" ry="85" fill="#F8F5EC" opacity="0.7" />
          <path
            d="M420,255 Q565,285 745,275"
            stroke="#DFD5C0"
            strokeWidth="16"
            fill="none"
            opacity="0.55"
          />
          {/* Sri Lanka landmass */}
          <ellipse cx="645" cy="720" rx="28" ry="42" fill="#F1EBDC" opacity="0.9" />
        </svg>
      </div>
      <div className="midground" aria-hidden="true" />

      {/* Screen-reader live region for state changes (WCAG 2.2 AA) */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <TopBar />

      <main id="main-workspace" className="relative z-[1] flex-1 w-full pb-24 lg:pb-6">
        {!dbReady ? (
          <div className="chapter">
            <div className="py-12 text-center text-base text-[var(--text-muted)]">
              Loading offline preparedness store...
            </div>
          </div>
        ) : (
          <>
            {activePage === 'prepare' && <PreparePage />}
            {activePage === 'hazard' && <HazardPage />}
            {activePage === 'checklist' && <ChecklistPage />}
            {activePage === 'kit' && <KitPage />}
            {activePage === 'contacts' && <ContactsPage />}
            {activePage === 'sources' && <SourcesPage />}
          </>
        )}
      </main>

      <MobileBottomNav />
      <DisasterToastPopup />
      <NotificationReaderModal />
      <SOSSheet />
      <PanicModeOverlay />
    </div>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <AppProvider>
        <WorkspaceShell />
      </AppProvider>
    </AppErrorBoundary>
  );
}
