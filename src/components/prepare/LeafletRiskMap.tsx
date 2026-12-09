import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Language } from '../../types';
import type { DisasterMapMarker, RiskSeverity } from '../../data/riskMapData';

const SEVERITY_HEX: Record<RiskSeverity, { fill: string; stroke: string }> = {
  low: { fill: '#16A34A', stroke: '#14532D' },
  moderate: { fill: '#D97706', stroke: '#78350F' },
  high: { fill: '#EA580C', stroke: '#7C2D12' },
  severe: { fill: '#DC2626', stroke: '#7F1D1D' },
};

interface LeafletRiskMapProps {
  center: [number, number];
  zoom: number;
  markers: DisasterMapMarker[];
  language: Language;
  isOnline: boolean;
  ariaLabel: string;
  onHoverMarker: (marker: DisasterMapMarker | null) => void;
  heightClass?: string;
}

export const LeafletRiskMap: React.FC<LeafletRiskMapProps> = ({
  center,
  zoom,
  markers,
  language,
  isOnline,
  ariaLabel,
  onHoverMarker,
  heightClass = 'h-[235px]',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const hoverCbRef = useRef(onHoverMarker);

  useEffect(() => {
    hoverCbRef.current = onHoverMarker;
  }, [onHoverMarker]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: false, // Prevents trapping scroll inside the 3-part scrollable container
      attributionControl: true,
      zoomControl: true,
    });

    const overlayGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    overlayGroupRef.current = overlayGroup;

    const handleResize = () => {
      map.invalidateSize();
    };
    window.addEventListener('resize', handleResize);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => map.invalidateSize())
        : null;
    resizeObserver?.observe(containerRef.current);

    const mountTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    map.on('click', () => {
      hoverCbRef.current(null);
    });

    return () => {
      window.clearTimeout(mountTimer);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      overlayGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update map center & zoom when state selection or view props change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setView(center, zoom, { animate: false });
    const timer = window.setTimeout(() => map.invalidateSize(), 60);
    return () => window.clearTimeout(timer);
  }, [center, zoom]);

  // Attach real CARTO Voyager cartographic tiles when online (clean pastel roads, cities, terrain, rivers)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    if (isOnline) {
      const tileLayer = L.tileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          subdomains: 'abcd',
          maxZoom: 18,
        }
      ).addTo(map);
      tileLayerRef.current = tileLayer;
    }
  }, [isOnline]);

  // Render colored risk zone circles + interactive pins with hover/click support
  useEffect(() => {
    const overlayGroup = overlayGroupRef.current;
    if (!overlayGroup) return;
    overlayGroup.clearLayers();

    let clearHoverTimer: number | null = null;

    const triggerOver = (marker: DisasterMapMarker) => {
      if (clearHoverTimer !== null) {
        window.clearTimeout(clearHoverTimer);
        clearHoverTimer = null;
      }
      hoverCbRef.current(marker);
    };

    const triggerOut = () => {
      if (clearHoverTimer !== null) {
        window.clearTimeout(clearHoverTimer);
      }
      clearHoverTimer = window.setTimeout(() => {
        hoverCbRef.current(null);
      }, 45);
    };

    markers.forEach((marker) => {
      const palette = SEVERITY_HEX[marker.severity];

      // Shaded geographic impact zone
      const zone = L.circle([marker.lat, marker.lng], {
        radius: marker.radiusMeters,
        color: palette.stroke,
        weight: 1.5,
        fillColor: palette.fill,
        fillOpacity: 0.24,
      });

      // Crisp center interactive marker pin
      const pin = L.circleMarker([marker.lat, marker.lng], {
        radius: 8,
        color: '#FFFFFF',
        weight: 2.5,
        fillColor: palette.fill,
        fillOpacity: 0.96,
      });

      zone.on('mouseover', () => triggerOver(marker));
      zone.on('mouseout', triggerOut);
      zone.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        triggerOver(marker);
      });

      pin.on('mouseover', () => triggerOver(marker));
      pin.on('mouseout', triggerOut);
      pin.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        triggerOver(marker);
      });

      zone.addTo(overlayGroup);
      pin.addTo(overlayGroup);
    });

    return () => {
      if (clearHoverTimer !== null) {
        window.clearTimeout(clearHoverTimer);
      }
    };
  }, [markers, language]);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={ariaLabel}
      className={`w-full ${heightClass} isolate bg-[#DCE7F4]`}
    />
  );
};
