import React from 'react';
import {
  Activity,
  CircleHelp,
  Flame,
  Mountain,
  Waves,
  Wind,
} from 'lucide-react';
import type { HazardId } from '../types';

export const BrandShield: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="shieldGrad" x1="5" y1="3" x2="31" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0D2D52" />
        <stop offset="100%" stopColor="#1557B0" />
      </linearGradient>
    </defs>
    <path
      d="M18 3L5 8.2V17.4C5 25.3 10.5 31.8 18 34C25.5 31.8 31 25.3 31 17.4V8.2L18 3Z"
      fill="url(#shieldGrad)"
    />
    <path
      d="M18 6.5L8.2 10.4V17.2C8.2 23.4 12.4 28.6 18 30.4V6.5Z"
      fill="#FFFFFF"
      fillOpacity="0.16"
    />
    <path
      d="M18 11.5V24.5M12.5 18H23.5"
      stroke="#FFFFFF"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </svg>
);

export const HazardIcon: React.FC<{
  hazard: HazardId;
  className?: string;
}> = ({ hazard, className = 'w-5 h-5' }) => {
  switch (hazard) {
    case 'flood':
      return <Waves className={className} aria-hidden="true" />;
    case 'earthquake':
      return <Activity className={className} aria-hidden="true" />;
    case 'fire':
      return <Flame className={className} aria-hidden="true" />;
    case 'landslide':
      return <Mountain className={className} aria-hidden="true" />;
    case 'cyclone':
      return <Wind className={className} aria-hidden="true" />;
    case 'others':
    default:
      return <CircleHelp className={className} aria-hidden="true" />;
  }
};
