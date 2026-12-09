import React, { useEffect, useRef, useState } from 'react';
import type { DisasterKitSupply } from '../../data/kitLoadouts';
import { KitItemIllustration } from './KitItemIllustration';

interface InteractiveBagSvgProps {
  /** 0 = completely unzipped, 1 = completely zipped */
  zipProgress: number;
  packedSupplies: DisasterKitSupply[];
  catchingPulse: boolean;
  reducedMotion: boolean;
  mouthRef: React.RefObject<HTMLDivElement | null>;
}

// Quadratic Bezier seam points for the top zipper track across the bag mouth
const P0 = { x: 72, y: 120 };
const P1 = { x: 160, y: 88 };
const P2 = { x: 248, y: 120 };

function evalSeam(t: number) {
  const mt = 1 - t;
  const x = mt * mt * P0.x + 2 * mt * t * P1.x + t * t * P2.x;
  const y = mt * mt * P0.y + 2 * mt * t * P1.y + t * t * P2.y;
  const dx = 2 * mt * (P1.x - P0.x) + 2 * t * (P2.x - P1.x);
  const dy = 2 * mt * (P1.y - P0.y) + 2 * t * (P2.y - P1.y);
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x, y, angleDeg };
}

export const InteractiveBagSvg: React.FC<InteractiveBagSvgProps> = ({
  zipProgress,
  packedSupplies,
  catchingPulse,
  reducedMotion,
  mouthRef,
}) => {
  const clampedTarget = Math.max(0, Math.min(1, zipProgress));
  const [displayZip, setDisplayZip] = useState<number>(clampedTarget);
  const displayZipRef = useRef<number>(clampedTarget);

  // Smoothly glide the zipper slider & close the mouth teeth when zipProgress updates
  useEffect(() => {
    if (reducedMotion) {
      displayZipRef.current = clampedTarget;
      setDisplayZip(clampedTarget);
      return;
    }

    const startVal = displayZipRef.current;
    const endVal = clampedTarget;
    if (Math.abs(endVal - startVal) < 0.002) return;

    const startTime = performance.now();
    const duration = 360;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const next = startVal + (endVal - startVal) * eased;
      displayZipRef.current = next;
      setDisplayZip(next);
      if (elapsed < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [clampedTarget, reducedMotion]);

  // Compute open mouth geometry based on how much remains unzipped (from t = displayZip to t = 1)
  const sampleSteps = 18;
  const upperOpenPts: string[] = [];
  const lowerOpenPts: string[] = [];
  const closedTeethPts: { x: number; y: number; angleDeg: number }[] = [];
  const openUpperTeethPts: { x: number; y: number }[] = [];
  const openLowerTeethPts: { x: number; y: number }[] = [];

  const maxOpenSpread = 34; // Wide unzipped opening when displayZip === 0

  for (let i = 0; i <= sampleSteps; i++) {
    const t = i / sampleSteps;
    const pt = evalSeam(t);

    if (t <= displayZip + 0.001) {
      closedTeethPts.push(pt);
    }

    if (t >= displayZip - 0.001) {
      const span = Math.max(0.001, 1 - displayZip);
      const localU = Math.max(0, Math.min(1, (t - displayZip) / span));
      // Bell-like separation between zipper slider and the far right end
      const openFactor =
        displayZip >= 0.995 ? 0 : Math.sin(Math.PI * Math.pow(localU, 0.72));
      const upShift = openFactor * (maxOpenSpread * 0.34);
      const downShift = openFactor * (maxOpenSpread * 0.95);

      const ux = pt.x;
      const uy = pt.y - upShift;
      const lx = pt.x;
      const ly = pt.y + downShift;

      upperOpenPts.push(`${ux.toFixed(1)},${uy.toFixed(1)}`);
      lowerOpenPts.unshift(`${lx.toFixed(1)},${ly.toFixed(1)}`);

      if (i % 1 === 0 && displayZip < 0.995) {
        openUpperTeethPts.push({ x: ux, y: uy });
        openLowerTeethPts.push({ x: lx, y: ly });
      }
    }
  }

  const sliderPos = evalSeam(displayZip);
  const mouthCavityPolygon =
    upperOpenPts.length > 1 && displayZip < 0.995
      ? `M ${upperOpenPts.join(' L ')} L ${lowerOpenPts.join(' L ')} Z`
      : '';
  const upperLipPath =
    upperOpenPts.length > 1 ? `M ${upperOpenPts.join(' L ')}` : '';
  const lowerLipPath =
    lowerOpenPts.length > 1
      ? `M ${[...lowerOpenPts].reverse().join(' L ')}`
      : '';
  const closedTrackPath =
    closedTeethPts.length > 1
      ? `M ${closedTeethPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' L ')}`
      : '';

  const isFullyZipped = clampedTarget >= 0.999;

  return (
    <div className="relative w-full max-w-[330px] mx-auto select-none">
      {/* Invisible jump target anchor right over the bag mouth */}
      <div
        ref={mouthRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[30%] -translate-x-1/2 -translate-y-1/2 w-24 h-12 z-20"
      />

      <svg
        viewBox="0 0 320 340"
        className={`w-full h-auto drop-shadow-xl transition-transform ${
          !reducedMotion ? 'duration-200 ease-out' : ''
        }`}
        style={{
          transform: catchingPulse && !reducedMotion ? 'scale(1.04, 0.96)' : 'scale(1, 1)',
        }}
        role="img"
        aria-label={
          isFullyZipped
            ? 'Emergency kit backpack completely zipped'
            : `Emergency kit backpack, ${Math.round(clampedTarget * 100)}% zipped`
        }
      >
        <defs>
          <linearGradient id="bagShellGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D63C4" />
            <stop offset="55%" stopColor="#1557B0" />
            <stop offset="100%" stopColor="#0D3975" />
          </linearGradient>
          <linearGradient id="bagPocketGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10448A" />
            <stop offset="100%" stopColor="#0B2A57" />
          </linearGradient>
          <linearGradient id="bagCavityGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#041226" />
            <stop offset="100%" stopColor="#0D2D52" />
          </linearGradient>
          <clipPath id="mouthClip">
            {mouthCavityPolygon ? (
              <path d={mouthCavityPolygon} />
            ) : (
              <rect x="0" y="0" width="0" height="0" />
            )}
          </clipPath>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="160" cy="322" rx="108" ry="12" fill="#0D2D52" opacity="0.16" />

        {/* Shoulder straps peeking on left & right sides */}
        <path
          d="M64 115 C32 135, 28 245, 58 278 L72 260 C52 232, 54 150, 74 128 Z"
          fill="#0D2D52"
          stroke="#081E3A"
          strokeWidth="2.5"
        />
        <path
          d="M256 115 C288 135, 292 245, 262 278 L248 260 C268 232, 266 150, 246 128 Z"
          fill="#0D2D52"
          stroke="#081E3A"
          strokeWidth="2.5"
        />

        {/* Top carry handle loop */}
        <path
          d="M124 68 C124 36, 196 36, 196 68"
          fill="none"
          stroke="#0D2D52"
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d="M124 68 C124 36, 196 36, 196 68"
          fill="none"
          stroke="#2563EB"
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.45"
        />

        {/* Main Backpack Body */}
        <path
          d="M66 128 C66 72, 106 58, 160 58 C214 58, 254 72, 254 128 L266 254 C269 294, 244 316, 206 316 L114 316 C76 316, 51 294, 54 254 Z"
          fill="url(#bagShellGrad)"
          stroke="#082142"
          strokeWidth="3.5"
        />

        {/* Top arch highlight bevel */}
        <path
          d="M84 106 C96 78, 126 70, 160 70 C194 70, 224 78, 236 106"
          fill="none"
          stroke="#93C5FD"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.35"
        />

        {/* Open Dark Bag Mouth Cavity (visible whenever unzipped > 0%) */}
        {mouthCavityPolygon && (
          <g>
            <path d={mouthCavityPolygon} fill="url(#bagCavityGrad)" />
            {/* Small silhouettes of items resting inside the open bag */}
            <g clipPath="url(#mouthClip)">
              {packedSupplies.slice(0, 6).map((item, idx) => {
                const slotX = 88 + idx * 24;
                const slotY = 104 + (idx % 2) * 4;
                return (
                  <g key={item.id} transform={`translate(${slotX}, ${slotY}) scale(0.55)`}>
                    <KitItemIllustration visual={item.visual} svgSize={48} />
                  </g>
                );
              })}
            </g>
          </g>
        )}

        {/* Front Lower Emergency Pocket */}
        <rect
          x="84"
          y="188"
          width="152"
          height="104"
          rx="20"
          fill="url(#bagPocketGrad)"
          stroke="#082142"
          strokeWidth="2.8"
        />
        {/* High-visibility Amber Reflective Safety Strip */}
        <rect x="86" y="210" width="148" height="12" fill="#F59E0B" opacity="0.92" />
        {/* Emergency Medical Cross Emblem on Front Pocket */}
        <circle cx="160" cy="257" r="22" fill="#FFFFFF" stroke="#082142" strokeWidth="2.2" />
        <rect x="155" y="245" width="10" height="24" rx="2" fill="#DC2626" />
        <rect x="148" y="252" width="24" height="10" rx="2" fill="#DC2626" />

        {/* Unzipped Upper & Lower Chain Teeth Tracks */}
        {displayZip < 0.995 && (
          <g>
            <path
              d={upperLipPath}
              fill="none"
              stroke="#082142"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <path
              d={lowerLipPath}
              fill="none"
              stroke="#082142"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {openUpperTeethPts.map((pt, idx) => (
              <circle key={`ut-${idx}`} cx={pt.x} cy={pt.y} r="1.9" fill="#CBD5E1" />
            ))}
            {openLowerTeethPts.map((pt, idx) => (
              <circle key={`lt-${idx}`} cx={pt.x} cy={pt.y} r="1.9" fill="#CBD5E1" />
            ))}
          </g>
        )}

        {/* Zipped Closed Seam & Interlocked Metallic Chain Teeth */}
        {closedTrackPath && (
          <g>
            <path
              d={closedTrackPath}
              fill="none"
              stroke="#082142"
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            {closedTeethPts.map((pt, idx) => (
              <rect
                key={`ct-${idx}`}
                x={pt.x - 1.5}
                y={pt.y - 2.6}
                width="3"
                height="5.2"
                rx="0.8"
                fill={idx % 2 === 0 ? '#E2E8F0' : '#94A3B8'}
                transform={`rotate(${pt.angleDeg} ${pt.x} ${pt.y})`}
              />
            ))}
          </g>
        )}

        {/* Mechanical Zipper Slider & Amber Pull Tab */}
        <g transform={`translate(${sliderPos.x}, ${sliderPos.y}) rotate(${sliderPos.angleDeg})`}>
          <rect
            x="-9"
            y="-7"
            width="18"
            height="14"
            rx="3.5"
            fill="#E2E8F0"
            stroke="#082142"
            strokeWidth="2.2"
          />
          <rect x="-4" y="-3" width="8" height="6" rx="1.5" fill="#475569" />
          {/* Hanging Zipper Pull Tab */}
          <path
            d="M0 5 L-5 24 C-5 27, 5 27, 5 24 Z"
            fill="#F59E0B"
            stroke="#082142"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
};
