import React, { useState } from 'react';
import { ArrowRight, Calendar, MapPin, ShieldAlert, WifiOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  INDIA_DISASTER_MARKERS,
  MATHURA_DISTRICT_CLIP,
  MATHURA_DISTRICT_IMAGE_SRC,
  MATHURA_DISTRICT_MARKERS,
  STATE_DISASTER_MAPS,
  type DisasterMapMarker,
  type ImageClipConfig,
  type RiskSeverity,
} from '../../data/riskMapData';
import { LeafletRiskMap } from './LeafletRiskMap';

type RiskMapLevel = 'country' | 'state' | 'district';

const SEVERITY_STYLES: Record<
  RiskSeverity,
  { fill: string; stroke: string; badgeBg: string; badgeText: string }
> = {
  low: {
    fill: '#16A34A',
    stroke: '#14532D',
    badgeBg: 'bg-[#DCFCE7]',
    badgeText: 'text-[#166534]',
  },
  moderate: {
    fill: '#D97706',
    stroke: '#78350F',
    badgeBg: 'bg-[#FEF3C7]',
    badgeText: 'text-[#92400E]',
  },
  high: {
    fill: '#EA580C',
    stroke: '#7C2D12',
    badgeBg: 'bg-[#FFEDD5]',
    badgeText: 'text-[#9A3412]',
  },
  severe: {
    fill: '#DC2626',
    stroke: '#7F1D1D',
    badgeBg: 'bg-[#FEE2E2]',
    badgeText: 'text-[#B91C1C]',
  },
};

export const DisasterRiskMapCard: React.FC<{
  onViewFullMap: () => void;
}> = ({ onViewFullMap }) => {
  const { language, t, isOnline, riskMapLevel, setRiskMapLevel } = useApp();

  const activeLevel = riskMapLevel;
  const [selectedStateId, setSelectedStateId] = useState<string>('up');
  const [hoveredIndia, setHoveredIndia] = useState<DisasterMapMarker | null>(null);
  const [hoveredState, setHoveredState] = useState<DisasterMapMarker | null>(null);
  const [hoveredDistrict, setHoveredDistrict] =
    useState<DisasterMapMarker | null>(null);

  const activeState =
    STATE_DISASTER_MAPS.find((s) => s.id === selectedStateId) ??
    STATE_DISASTER_MAPS[0];

  const handleSelectLevel = (level: RiskMapLevel) => {
    setRiskMapLevel(level);
    setHoveredIndia(null);
    setHoveredState(null);
    setHoveredDistrict(null);
  };

  const renderHoverTooltip = (marker: DisasterMapMarker | null) => {
    if (!marker) return null;
    const sevStyle = SEVERITY_STYLES[marker.severity];
    const sevLabel = t.prepare.dashboard.riskLevels[marker.severity];

    return (
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none absolute left-2.5 right-2.5 bottom-2.5 sm:right-auto sm:max-w-[300px] z-[1000] rounded-xl border border-[var(--border-hairline)] bg-[var(--navy)]/96 p-3 shadow-lg text-xs space-y-1.5 backdrop-blur-sm"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="font-bold text-[var(--text)] leading-snug">
              {marker.name[language]}
            </p>
            <p className="text-[11px] font-medium text-[var(--text-secondary)]">
              {marker.hazardLabel[language]}
            </p>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${sevStyle.badgeBg} ${sevStyle.badgeText}`}
          >
            {sevLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-readable-muted)] pt-1 border-t border-[var(--border-hairline)]">
          <span className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--text)] tabular-nums">
            <Calendar className="w-3.5 h-3.5 text-[var(--amber)] shrink-0" aria-hidden="true" />
            <span>
              {t.prepare.dashboard.occurredOn}: {marker.dateOccurred}
            </span>
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-[var(--amber)] shrink-0" aria-hidden="true" />
            <span>
              {t.prepare.dashboard.severityLabel}: {sevLabel}
            </span>
          </span>
        </div>

        <p className="text-[11px] text-[var(--text-readable-muted)]">
          <strong className="text-[var(--text)]">
            {t.prepare.dashboard.sourceLabel}:
          </strong>{' '}
          {marker.source}
        </p>
      </div>
    );
  };

  const renderOfflineBadge = () => {
    if (isOnline) return null;
    return (
      <div className="pointer-events-none absolute top-2 right-2 z-[900] inline-flex items-center gap-1 rounded-md border border-[var(--status-amber-border)] bg-[var(--status-amber-bg)] px-2 py-1 text-[11px] font-semibold text-[var(--status-amber-text)] shadow-sm">
        <WifiOff className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>{t.global.needsInternet}</span>
      </div>
    );
  };

  const renderImagePinMap = (
    imageSrc: string,
    aspectClass: string,
    maxWidthClass: string,
    bgClass: string,
    altLabel: string,
    markers: DisasterMapMarker[],
    activeMarker: DisasterMapMarker | null,
    onHover: (m: DisasterMapMarker | null) => void,
    clipConfig?: ImageClipConfig
  ) => (
    <div
      className={`relative isolate rounded-lg overflow-hidden border border-[var(--border-hairline)] ${bgClass} flex items-center justify-center py-2`}
      onClick={() => onHover(null)}
    >
      <div className={`relative w-full ${maxWidthClass} ${aspectClass} mx-auto select-none`}>
        {clipConfig ? (
          <svg
            viewBox={clipConfig.viewBox}
            className="w-full h-full block drop-shadow-sm"
            role="img"
            aria-label={altLabel}
          >
            <defs>
              <clipPath id={clipConfig.id}>
                <polygon points={clipConfig.points} />
              </clipPath>
            </defs>
            <image
              href={imageSrc}
              x={0}
              y={0}
              width={clipConfig.imgWidth}
              height={clipConfig.imgHeight}
              clipPath={`url(#${clipConfig.id})`}
            />
          </svg>
        ) : (
          <img
            src={imageSrc}
            alt={altLabel}
            className="w-full h-full object-contain block"
            draggable={false}
          />
        )}

        {markers.map((marker) => {
          if (marker.imgX === undefined || marker.imgY === undefined) {
            return null;
          }
          const style = SEVERITY_STYLES[marker.severity];
          const isActive = activeMarker?.id === marker.id;

          return (
            <button
              key={marker.id}
              type="button"
              aria-label={`${marker.name[language]} — ${marker.hazardLabel[language]}, ${t.prepare.dashboard.occurredOn}: ${marker.dateOccurred}, ${t.prepare.dashboard.severityLabel}: ${t.prepare.dashboard.riskLevels[marker.severity]}`}
              onMouseEnter={() => onHover(marker)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(marker)}
              onBlur={() => onHover(null)}
              onClick={(e) => {
                e.stopPropagation();
                onHover(isActive ? null : marker);
              }}
              style={{
                left: `${marker.imgX}%`,
                top: `${marker.imgY}%`,
              }}
              className={`absolute -translate-x-1/2 -translate-y-full p-1 cursor-pointer focus:outline-none transition-transform ${
                isActive ? 'z-30 scale-125' : 'z-10 hover:scale-115'
              }`}
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: style.fill }}
                className="pointer-events-none absolute left-1/2 bottom-0.5 -translate-x-1/2 w-5 h-5 rounded-full opacity-30"
              />
              <svg
                viewBox="0 0 28 36"
                className="relative w-5 h-6 drop-shadow"
                aria-hidden="true"
              >
                <path
                  d="M14 2 C7.4 2, 2 7.4, 2 14 C2 22.8, 14 34, 14 34 C14 34, 26 22.8, 26 14 C26 7.4, 20.6 2, 14 2 Z"
                  fill={style.fill}
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                />
                <circle cx="14" cy="13.5" r="4.5" fill="#FFFFFF" />
              </svg>
            </button>
          );
        })}
      </div>

      {renderHoverTooltip(activeMarker)}
    </div>
  );

  return (
    <article className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/95 p-4 sm:p-6 shadow-sm flex flex-col gap-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--text)]">
            {t.prepare.dashboard.riskMapTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-readable-muted)]">
            {t.prepare.dashboard.hoverHint}
          </p>
        </div>

        <button
          type="button"
          onClick={onViewFullMap}
          className="inline-flex items-center gap-1 min-h-[40px] px-2 text-xs sm:text-sm font-bold text-[var(--amber)] hover:underline whitespace-nowrap shrink-0"
        >
          <span>{t.prepare.dashboard.viewFullMap}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Level Selector Buttons + Severity Legend Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label={t.prepare.dashboard.riskMapTitle}
          className="flex flex-wrap items-center gap-1.5"
        >
          {(['country', 'state', 'district'] as RiskMapLevel[]).map((level) => {
            const isSelected = activeLevel === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => handleSelectLevel(level)}
                aria-pressed={isSelected}
                className={`min-h-[38px] px-3.5 rounded-lg border text-xs font-bold whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'border-[var(--amber)] bg-[var(--amber)] text-[var(--on-accent)]'
                    : 'border-[var(--border-hairline)] bg-[var(--night)] hover:bg-[var(--deep-blue)] text-[var(--text)]'
                }`}
              >
                {t.prepare.dashboard.riskMapParts[level]}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-semibold text-[var(--text)]">
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" aria-hidden="true" />
            {t.prepare.dashboard.riskLevels.low}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" aria-hidden="true" />
            {t.prepare.dashboard.riskLevels.moderate}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EA580C]" aria-hidden="true" />
            {t.prepare.dashboard.riskLevels.high}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" aria-hidden="true" />
            {t.prepare.dashboard.riskLevels.severe}
          </span>
        </div>
      </div>

      {/* Active Risk Map Part */}
      {activeLevel === 'country' && (
        <section
          aria-labelledby="risk-part-india-heading"
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-3.5 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <h3
              id="risk-part-india-heading"
              className="text-xs sm:text-sm font-bold text-[var(--text)] flex items-center gap-1.5"
            >
              <MapPin className="w-4 h-4 text-[var(--amber)] shrink-0" aria-hidden="true" />
              <span>{t.prepare.dashboard.riskMapParts.country}</span>
            </h3>
            <span className="text-[11px] text-[var(--text-readable-muted)]">
              NDMA · IMD · CWC · SACHET
            </span>
          </div>

          {renderImagePinMap(
            '/assets/aistudio/image_6241c48a.png',
            'aspect-[1519/1773]',
            'max-w-[390px]',
            'bg-white',
            t.prepare.dashboard.riskMapParts.country,
            INDIA_DISASTER_MARKERS,
            hoveredIndia,
            setHoveredIndia
          )}
        </section>
      )}

      {activeLevel === 'state' && (
        <section
          aria-labelledby="risk-part-state-heading"
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-3.5 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              id="risk-part-state-heading"
              className="text-xs sm:text-sm font-bold text-[var(--text)] flex items-center gap-1.5"
            >
              <MapPin className="w-4 h-4 text-[var(--amber)] shrink-0" aria-hidden="true" />
              <span>
                {t.prepare.dashboard.riskMapParts.state}: {activeState.name[language]}
              </span>
            </h3>

            <div className="flex items-center gap-2">
              <label
                htmlFor="risk-map-state-select"
                className="text-[11px] font-semibold text-[var(--text-secondary)]"
              >
                {t.prepare.dashboard.selectState}
              </label>
              <select
                id="risk-map-state-select"
                value={selectedStateId}
                onChange={(e) => {
                  setSelectedStateId(e.target.value);
                  setHoveredState(null);
                }}
                className="min-h-[36px] px-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--navy)] text-xs font-semibold text-[var(--text)]"
              >
                {STATE_DISASTER_MAPS.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name[language]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activeState.imageSrc ? (
            renderImagePinMap(
              activeState.imageSrc,
              activeState.imageAspect ?? 'aspect-[612/588]',
              activeState.id === 'kl'
                ? 'max-w-[270px]'
                : activeState.id === 'as'
                  ? 'max-w-[440px]'
                  : 'max-w-[400px]',
              activeState.clipConfig ? 'bg-white' : 'bg-[#F5F5F5]',
              `${t.prepare.dashboard.riskMapParts.state}: ${activeState.name[language]}`,
              activeState.markers,
              hoveredState,
              setHoveredState,
              activeState.clipConfig
            )
          ) : (
            <div className="relative isolate rounded-lg overflow-hidden border border-[var(--border-hairline)]">
              <LeafletRiskMap
                center={activeState.center}
                zoom={activeState.zoom}
                markers={activeState.markers}
                language={language}
                isOnline={isOnline}
                ariaLabel={`${t.prepare.dashboard.riskMapParts.state}: ${activeState.name[language]}`}
                onHoverMarker={setHoveredState}
                heightClass="h-[280px]"
              />
              {renderOfflineBadge()}
              {renderHoverTooltip(hoveredState)}
            </div>
          )}
        </section>
      )}

      {activeLevel === 'district' && (
        <section
          aria-labelledby="risk-part-district-heading"
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--night)] p-3.5 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              id="risk-part-district-heading"
              className="text-xs sm:text-sm font-bold text-[var(--text)] flex items-center gap-1.5"
            >
              <MapPin className="w-4 h-4 text-[var(--amber)] shrink-0" aria-hidden="true" />
              <span>{t.prepare.dashboard.riskMapParts.district}</span>
            </h3>
            <span className="text-[11px] text-[var(--text-readable-muted)]">
              CWC · Mathura NIC · GLA
            </span>
          </div>

          {renderImagePinMap(
            MATHURA_DISTRICT_IMAGE_SRC,
            'aspect-[460/538]',
            'max-w-[390px]',
            'bg-white',
            t.prepare.dashboard.riskMapParts.district,
            MATHURA_DISTRICT_MARKERS,
            hoveredDistrict,
            setHoveredDistrict,
            { id: 'clip-mathura-district', ...MATHURA_DISTRICT_CLIP }
          )}
        </section>
      )}
    </article>
  );
};
