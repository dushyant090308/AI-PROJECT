import React from 'react';
import type { KitItemVisual } from '../../data/kitLoadouts';

export const KitItemIllustration: React.FC<{
  visual: KitItemVisual;
  className?: string;
  svgSize?: number;
}> = ({ visual, className = 'w-11 h-11', svgSize }) => {
  const dim = svgSize ? { width: svgSize, height: svgSize } : {};
  switch (visual) {
    case 'water':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <rect x="19" y="5" width="10" height="5" rx="2" fill="#0D2D52" />
          <path
            d="M18 11h12l3 6v23a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V17l3-6z"
            fill="#60A5FA"
            stroke="#0D2D52"
            strokeWidth="2.2"
          />
          <rect x="16" y="21" width="16" height="9" fill="#DBEAFE" />
          <path d="M24 23c1.8 2 2.5 3.3 2.5 4.3a2.5 2.5 0 0 1-5 0c0-1 .7-2.3 2.5-4.3z" fill="#1557B0" />
        </svg>
      );
    case 'waterproofPouch':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <rect x="7" y="10" width="34" height="28" rx="4" fill="#DBEAFE" stroke="#0D2D52" strokeWidth="2.2" />
          <line x1="9" y1="16" x2="39" y2="16" stroke="#1557B0" strokeWidth="2.5" strokeDasharray="3 2" />
          <rect x="12" y="21" width="16" height="11" rx="2" fill="#FFFFFF" stroke="#0D2D52" strokeWidth="1.5" />
          <circle cx="17" cy="26.5" r="2.2" fill="#1557B0" />
          <rect x="21" y="24.5" width="5" height="2" rx="1" fill="#0D2D52" />
          <rect x="31" y="22" width="6" height="10" rx="1" fill="#16A34A" />
        </svg>
      );
    case 'torch':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <polygon points="34,12 45,7 45,25 34,20" fill="#FDE68A" opacity="0.85" />
          <rect x="8" y="18" width="19" height="11" rx="3" fill="#0D2D52" />
          <path d="M27 16l8-4v20l-8-4V16z" fill="#F59E0B" stroke="#0D2D52" strokeWidth="2" />
          <rect x="14" y="20" width="5" height="3" rx="1" fill="#EF4444" />
        </svg>
      );
    case 'whistle':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <circle cx="19" cy="28" r="10" fill="#F59E0B" stroke="#0D2D52" strokeWidth="2.2" />
          <path d="M23 19h17l-2 7H27" fill="#F59E0B" stroke="#0D2D52" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="19" cy="28" r="3.5" fill="#0D2D52" />
          <path d="M35 12l3-4M40 15l4-1" stroke="#1557B0" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'firstAid':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <path d="M18 14v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" fill="none" stroke="#0D2D52" strokeWidth="2.5" />
          <rect x="7" y="14" width="34" height="24" rx="5" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2.4" />
          <rect x="21" y="19" width="6" height="14" rx="1" fill="#DC2626" />
          <rect x="17" y="23" width="14" height="6" rx="1" fill="#DC2626" />
        </svg>
      );
    case 'powerBank':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <rect x="12" y="8" width="24" height="32" rx="4" fill="#1E293B" stroke="#0D2D52" strokeWidth="2" />
          <rect x="16" y="12" width="16" height="24" rx="2" fill="#0F172A" />
          <polygon points="25,15 19,25 24,25 23,33 29,23 24,23" fill="#FBBF24" />
          <circle cx="20" cy="10.5" r="1" fill="#22C55E" />
          <circle cx="24" cy="10.5" r="1" fill="#22C55E" />
        </svg>
      );
    case 'ors':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <rect x="10" y="9" width="28" height="30" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" />
          <rect x="10" y="14" width="28" height="8" fill="#16A34A" />
          <text x="24" y="20" textAnchor="middle" fill="#FFFFFF" fontSize="6.5" fontWeight="bold">ORS</text>
          <path d="M24 26v8M20 30h8" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'shoes':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <path d="M8 31h32v4a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2v-4z" fill="#0D2D52" />
          <path d="M10 31l2-14 8 3 4-4c4 5 9 8 15 9l1 6H10z" fill="#B45309" stroke="#0D2D52" strokeWidth="2" strokeLinejoin="round" />
          <line x1="21" y1="22" x2="25" y2="25" stroke="#FEF3C7" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'mask':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <path d="M11 21c0 0 6-6 13-6s13 6 13 6v9c0 5-6 9-13 9s-13-4-13-9v-9z" fill="#E0F2FE" stroke="#0D2D52" strokeWidth="2.2" />
          <path d="M11 22c-3 0-5 2-5 4s2 4 5 4M37 22c3 0 5 2 5 4s-2 4-5 4" fill="none" stroke="#1557B0" strokeWidth="2" />
          <line x1="16" y1="25" x2="32" y2="25" stroke="#93C5FD" strokeWidth="2" />
          <line x1="17" y1="30" x2="31" y2="30" stroke="#93C5FD" strokeWidth="2" />
        </svg>
      );
    case 'dampCloth':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <rect x="9" y="13" width="30" height="23" rx="4" fill="#93C5FD" stroke="#0D2D52" strokeWidth="2.2" />
          <path d="M13 21h22M13 27h22" stroke="#EFF6FF" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M35 8c2 2.2 2.8 3.6 2.8 4.6a2.8 2.8 0 0 1-5.6 0c0-1 .8-2.4 2.8-4.6z" fill="#0284C7" />
        </svg>
      );
    case 'gloves':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <path d="M14 25V12a2.2 2.2 0 0 1 4.4 0v9V9a2.2 2.2 0 0 1 4.4 0v12V10a2.2 2.2 0 0 1 4.4 0v12v-8a2.2 2.2 0 0 1 4.4 0v16c0 5-3.8 9-8.8 9h-2c-4.5 0-8.2-3-9-7.4L9 25a2.2 2.2 0 0 1 4-1.8L14 25z" fill="#EA580C" stroke="#0D2D52" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'keysId':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <rect x="8" y="14" width="24" height="17" rx="3" fill="#FFFFFF" stroke="#1557B0" strokeWidth="2.2" />
          <circle cx="15" cy="22" r="2.8" fill="#1557B0" />
          <line x1="20" y1="20" x2="28" y2="20" stroke="#0D2D52" strokeWidth="2" />
          <line x1="20" y1="25" x2="26" y2="25" stroke="#64748B" strokeWidth="2" />
          <circle cx="35" cy="27" r="5" fill="#F59E0B" stroke="#0D2D52" strokeWidth="2" />
          <path d="M35 32v9h3M35 38h3" stroke="#0D2D52" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'blanket':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <rect x="8" y="12" width="32" height="24" rx="4" fill="#DC2626" stroke="#0D2D52" strokeWidth="2.2" />
          <rect x="13" y="17" width="22" height="14" rx="2" fill="#FDE68A" />
          <path d="M24 19c1.5 2.5 3.5 4.2 3.5 6.4a3.5 3.5 0 0 1-7 0c0-2.2 2-3.9 3.5-6.4z" fill="#DC2626" />
        </svg>
      );
    case 'raincoat':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <path d="M18 11c0-3 2.5-5 6-5s6 2 6 5l8 5 4 12-6 2-2-7v16H14V23l-2 7-6-2 4-12 8-5z" fill="#F59E0B" stroke="#0D2D52" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="24" y1="14" x2="24" y2="39" stroke="#0D2D52" strokeWidth="2" />
        </svg>
      );
    case 'rations':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <rect x="9" y="13" width="30" height="24" rx="4" fill="#FDE68A" stroke="#0D2D52" strokeWidth="2.2" />
          <rect x="13" y="18" width="22" height="14" rx="2" fill="#D97706" />
          <circle cx="19" cy="25" r="2" fill="#FEF3C7" />
          <circle cx="24" cy="25" r="2" fill="#FEF3C7" />
          <circle cx="29" cy="25" r="2" fill="#FEF3C7" />
        </svg>
      );
    case 'radio':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <line x1="14" y1="16" x2="33" y2="7" stroke="#0D2D52" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="8" y="16" width="32" height="22" rx="4" fill="#1557B0" stroke="#0D2D52" strokeWidth="2.2" />
          <circle cx="18" cy="27" r="6" fill="#0D2D52" />
          <rect x="27" y="21" width="9" height="5" rx="1" fill="#FEF3C7" />
          <circle cx="31.5" cy="31" r="2.2" fill="#F59E0B" />
        </svg>
      );
    case 'cap':
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <path d="M9 28c0-9 6.5-15 15-15s15 6 15 15H9z" fill="#38BDF8" stroke="#0D2D52" strokeWidth="2.2" />
          <path d="M9 28h34c0 3.5-4.5 5-10 5H9v-5z" fill="#0284C7" stroke="#0D2D52" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case 'fan':
    default:
      return (
        <svg viewBox="0 0 48 48" {...dim} className={className} aria-hidden="true">
          <circle cx="24" cy="20" r="11" fill="#DBEAFE" stroke="#1557B0" strokeWidth="2.2" />
          <circle cx="24" cy="20" r="2.5" fill="#0D2D52" />
          <path d="M24 17c-2-5 4-6 3-1M27 20c5-2 6 4 1 3M24 23c2 5-4 6-3 1M21 20c-5 2-6-4-1-3" fill="#1557B0" />
          <rect x="21" y="31" width="6" height="10" rx="2" fill="#0D2D52" />
        </svg>
      );
  }
};
