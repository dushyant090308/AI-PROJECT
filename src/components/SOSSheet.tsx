import React, { useEffect, useState } from 'react';
import {
  MapPin,
  MessageSquare,
  PhoneCall,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SOSSheet: React.FC = () => {
  const {
    sosOpen,
    closeSos,
    sosTriggerReason,
    contacts,
    language,
    t,
    isOnline,
  } = useApp();

  const [includeLocation, setIncludeLocation] = useState(false);
  const [coordsText, setCoordsText] = useState<string | null>(null);
  const [locationStatus, setLocationStatus] = useState<
    'idle' | 'fetching' | 'ready' | 'unavailable'
  >('idle');

  useEffect(() => {
    if (!sosOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSos();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sosOpen, closeSos]);

  if (!sosOpen) return null;

  const personalContacts = contacts.filter((c) => !c.is_official);
  const emergencyServices = [
    contacts.find((c) => c.phone === '108'),
    contacts.find((c) => c.phone === '101'),
    contacts.find((c) => c.phone === '1077'),
    contacts.find((c) => c.phone === '112'),
  ].filter(Boolean);

  const handleToggleLocation = (checked: boolean) => {
    setIncludeLocation(checked);
    if (!checked) {
      setCoordsText(null);
      setLocationStatus('idle');
      return;
    }
    if (!navigator.geolocation) {
      setLocationStatus('unavailable');
      setCoordsText(null);
      return;
    }
    setLocationStatus('fetching');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(5);
        const lng = pos.coords.longitude.toFixed(5);
        setCoordsText(`${lat}, ${lng}`);
        setLocationStatus('ready');
      },
      () => {
        setCoordsText(null);
        setLocationStatus('unavailable');
      },
      { timeout: 6000 }
    );
  };

  const smsRecipients = personalContacts.map((c) => c.phone).join(',');
  const locationPart =
    includeLocation && coordsText
      ? `My location: https://maps.google.com/?q=${coordsText.replace(/\s+/g, '')}`
      : 'Location unavailable (please call me back).';
  const smsBody = `SOS EMERGENCY: I need urgent help. ${locationPart}`;
  const smsHref = `sms:${smsRecipients}?body=${encodeURIComponent(smsBody)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-sheet-title"
      className="fixed inset-0 z-50 bg-[#0D2D52]/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)] p-5 sm:p-6 space-y-6 text-[var(--text)] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[var(--rose)] text-[var(--on-accent)] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="sos-sheet-title"
                className="font-display text-xl font-bold title"
              >
                {t.sosSheet.title}
              </h2>
              <p className="text-xs text-[var(--text-readable-muted)]">
                {t.sosSheet.triggeredBy}: {sosTriggerReason}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeSos}
            aria-label={t.global.close}
            className="min-h-[48px] min-w-[48px] rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] flex items-center justify-center text-[var(--text)] hover:bg-[var(--deep-blue)]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm text-[var(--text-secondary)]">
          {t.sosSheet.subtitle}
        </p>

        {/* 1. User's personal contacts FIRST */}
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-[var(--amber)]">
            {t.sosSheet.personalFirst}
          </h3>
          {personalContacts.length === 0 ? (
            <p className="text-sm text-[var(--text-readable-muted)] rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-3.5">
              {t.sosSheet.noPersonal}
            </p>
          ) : (
            <ul className="space-y-2">
              {personalContacts.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--text)] truncate">
                      {c.label}
                    </p>
                    <p className="font-mono text-xs text-[var(--text-readable-muted)] tabular-nums">
                      {c.phone}
                    </p>
                  </div>
                  <a
                    href={`tel:${c.phone}`}
                    className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-full bg-[var(--amber)] hover:bg-[var(--accent-teal-hover)] text-[var(--on-accent)] text-sm font-bold whitespace-nowrap shrink-0"
                  >
                    <PhoneCall className="w-4 h-4" aria-hidden="true" />
                    <span>{t.contacts.callNow}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 2. Ambulance, Fire, Disaster Management, 112 */}
        <section className="space-y-3">
          <h3 className="text-sm font-bold text-[var(--amber)]">
            {t.sosSheet.officialEmergency}
          </h3>
          <ul className="space-y-2">
            {emergencyServices.map((c) => {
              if (!c) return null;
              return (
                <li
                  key={c.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[var(--text)]">
                      {language === 'hi' && c.labelHi ? c.labelHi : c.label}
                    </p>
                    <p className="font-mono text-xs text-[var(--text-readable-muted)] tabular-nums">
                      {c.phone} · {c.source}
                    </p>
                  </div>
                  <a
                    href={`tel:${c.phone}`}
                    className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-full bg-[var(--rose)] hover:bg-[var(--status-red-hover)] text-[var(--on-accent)] text-sm font-extrabold whitespace-nowrap shrink-0"
                  >
                    <PhoneCall className="w-4 h-4" aria-hidden="true" />
                    <span>{c.phone}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 3. Prepare Emergency SMS */}
        <section className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--deep-blue)]/60 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <MessageSquare className="w-4 h-4 text-[var(--amber)]" aria-hidden="true" />
            <span>{t.sosSheet.prepareSms}</span>
          </div>

          <label className="flex items-start gap-3 cursor-pointer min-h-[44px] py-1">
            <input
              type="checkbox"
              checked={includeLocation}
              onChange={(e) => handleToggleLocation(e.target.checked)}
              className="mt-1 w-5 h-5 accent-[var(--amber)]"
            />
            <span className="text-sm text-[var(--text)]">
              {t.sosSheet.includeLocation}
            </span>
          </label>

          {includeLocation && locationStatus === 'ready' && coordsText && (
            <p className="text-xs font-mono text-[var(--status-ok-text)] flex items-center gap-1.5 tabular-nums">
              <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{coordsText}</span>
            </p>
          )}

          {(!includeLocation || locationStatus === 'unavailable' || !isOnline) && (
            <p className="text-xs text-[var(--text-readable-muted)]">
              {t.sosSheet.locationUnavailable}
            </p>
          )}

          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--night)] p-3 text-xs font-mono text-[var(--text-secondary)]">
            {smsBody}
          </div>

          <a href={smsHref} className="button w-full text-sm">
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>{t.sosSheet.openSmsApp}</span>
          </a>
        </section>
      </div>
    </div>
  );
};
