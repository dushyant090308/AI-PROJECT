import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  MapPin,
  Navigation,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NeedsInternetNotice } from '../StateViews';

type MapScopeView = 'country' | 'state' | 'district';

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const MapSheltersTab: React.FC = () => {
  const { language, t, isOnline, alerts, shelters } = useApp();
  const [scope, setScope] = useState<MapScopeView>('district');
  const [showLocationPrompt, setShowLocationPrompt] = useState(false);
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locationError, setLocationError] = useState(false);

  const visibleAlerts = useMemo(() => {
    if (scope === 'country') return alerts;
    if (scope === 'state') {
      return alerts.filter(
        (a) => a.scope === 'state' || a.scope === 'district'
      );
    }
    return alerts.filter((a) => a.scope === 'district');
  }, [scope, alerts]);

  const sortedShelters = useMemo(() => {
    return shelters
      .map((s) => ({
        ...s,
        computedKm: userCoords
          ? Number(
              haversineKm(userCoords.lat, userCoords.lng, s.lat, s.lng).toFixed(1)
            )
          : s.distanceKm,
      }))
      .sort((a, b) => a.computedKm - b.computedKm);
  }, [userCoords, shelters]);

  const requestNearMeLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(true);
      setShowLocationPrompt(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocationError(false);
        setShowLocationPrompt(false);
      },
      () => {
        setLocationError(true);
        setShowLocationPrompt(false);
      },
      { timeout: 6000 }
    );
  };

  return (
    <section
      aria-labelledby="map-shelters-heading"
      className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 items-start"
    >
      <div className="reveal rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 backdrop-blur-sm p-4 sm:p-6 space-y-4 sm:space-y-5">
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-start justify-between gap-3 sm:gap-4">
          <div className="space-y-1 min-w-0">
            <h2
              id="map-shelters-heading"
              className="font-display text-xl sm:text-2xl font-bold title"
            >
              {t.prepare.map.title}
            </h2>
            <p className="text-sm text-[var(--text-readable-muted)]">
              {t.prepare.map.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setScope('district');
              setShowLocationPrompt(true);
            }}
            className="button w-full sm:w-auto text-sm whitespace-nowrap shrink-0"
          >
            <MapPin className="w-4 h-4" aria-hidden="true" />
            <span>{t.prepare.map.nearMeBtn}</span>
          </button>
        </div>

        <div
          role="group"
          aria-label="Alert scope"
          className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2"
        >
          {(['country', 'state', 'district'] as MapScopeView[]).map((view) => (
            <button
              key={view}
              type="button"
              onClick={() => setScope(view)}
              aria-pressed={scope === view}
              className={`min-h-[44px] px-3.5 sm:px-4 rounded-lg border text-xs font-bold text-center whitespace-normal sm:whitespace-nowrap shrink-0 transition-colors ${
                scope === view
                  ? 'bg-[var(--amber)] text-[var(--on-accent)] border-[var(--amber)]'
                  : 'bg-[var(--night)] text-[var(--text-secondary)] border-[var(--border-hairline)]'
              }`}
            >
              {t.prepare.map.views[view]}
            </button>
          ))}
        </div>

        {showLocationPrompt && (
          <div className="rounded-xl border border-[var(--amber)] bg-[var(--deep-blue)]/80 p-4 space-y-3">
            <h3 className="text-sm font-bold text-[var(--text)]">
              {t.prepare.map.locationReasonTitle}
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              {t.prepare.map.locationReasonBody}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={requestNearMeLocation}
                className="button text-sm"
              >
                {t.prepare.map.allowLocation}
              </button>
              <button
                type="button"
                onClick={() => setShowLocationPrompt(false)}
                className="min-h-[48px] px-4 rounded-full border border-[var(--border-hairline)] bg-[var(--night)] text-sm font-semibold text-[var(--text)]"
              >
                {t.global.cancel}
              </button>
            </div>
          </div>
        )}

        {locationError && (
          <p className="text-xs font-semibold text-[var(--status-amber-text)]">
            {t.prepare.map.locationDenied}
          </p>
        )}

        {!isOnline && (
          <NeedsInternetNotice message={t.prepare.map.offlineTilesNotice} />
        )}

        <div className="space-y-3 pt-2">
          <h3 className="text-base font-bold text-[var(--text)]">
            {t.prepare.map.alertsHeading}
          </h3>
          <ul className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--night)]">
            {visibleAlerts.map((alert) => (
              <li
                key={alert.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <AlertTriangle
                      className={`w-4 h-4 shrink-0 ${
                        alert.severity === 'warning'
                          ? 'text-[var(--amber)]'
                          : 'text-[var(--status-ok-text)]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-sm text-[var(--text)]">
                      {alert.title[language]}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-readable-muted)]">
                    {alert.issuer} · {alert.issuedAt}
                  </p>
                </div>

                {isOnline ? (
                  <a
                    href={alert.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--navy)] text-xs font-semibold text-[var(--amber)] whitespace-nowrap shrink-0"
                  >
                    <span>{t.prepare.openSource}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-xs font-semibold text-[var(--status-amber-text)] whitespace-nowrap">
                    {t.global.needsInternet}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="reveal rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/90 backdrop-blur-sm p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-[var(--text)]">
            {t.prepare.map.sheltersHeading}
          </h3>
          <span className="text-xs text-[var(--text-readable-muted)] font-mono tabular-nums">
            {t.prepare.map.cachedLabel}: 2026-01-16
          </span>
        </div>

        <ul className="space-y-3">
          {sortedShelters.map((shelter) => {
            const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${shelter.lat},${shelter.lng}`;
            return (
              <li
                key={shelter.id}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <p className="font-semibold text-[var(--text)]">
                    {language === 'hi' ? shelter.nameHi : shelter.name}
                  </p>
                  <p className="text-xs text-[var(--text-readable-muted)]">
                    {shelter.area} ·{' '}
                    <span className="font-mono font-semibold text-[var(--amber)] tabular-nums">
                      {shelter.computedKm} km
                    </span>{' '}
                    ·{' '}
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users className="w-3.5 h-3.5 inline" aria-hidden="true" />
                      {t.prepare.map.capacityLabel}: {shelter.capacity}
                    </span>
                  </p>
                  <p className="text-xs text-[var(--text-readable-muted)]">
                    {shelter.source} · {shelter.reviewedOn}
                  </p>
                </div>

                {isOnline ? (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="button w-full sm:w-auto text-sm whitespace-nowrap shrink-0"
                  >
                    <Navigation className="w-4 h-4" aria-hidden="true" />
                    <span>{t.prepare.map.directions}</span>
                  </a>
                ) : (
                  <span className="text-xs font-semibold text-[var(--status-amber-text)] whitespace-nowrap">
                    {t.global.needsInternet}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default MapSheltersTab;
