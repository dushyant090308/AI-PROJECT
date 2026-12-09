import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HAZARD_META } from '../data/i18n';
import { DISASTER_KIT_LOADOUTS, type DisasterKitSupply } from '../data/kitLoadouts';
import type { HazardId } from '../types';
import { HazardIcon } from '../components/BrandShield';
import { BackToPrepareButton } from '../components/BackToPrepareButton';
import { KitItemIllustration } from '../components/kit/KitItemIllustration';
import { InteractiveBagSvg } from '../components/kit/InteractiveBagSvg';

const HAZARDS: HazardId[] = [
  'flood',
  'earthquake',
  'fire',
  'landslide',
  'cyclone',
  'others',
];

const PACKED_STORAGE_KEY = 'dpa_kit_bag_packed_v1';

interface FlyingSupply {
  key: string;
  hazard: HazardId;
  supply: DisasterKitSupply;
  startLeft: number;
  startTop: number;
  width: number;
  height: number;
  dx: number;
  dy: number;
}

const FlyingSupplyNode: React.FC<{
  flying: FlyingSupply;
  language: 'en' | 'hi';
  onFinish: (key: string, hazard: HazardId, supply: DisasterKitSupply) => void;
}> = ({ flying, language, onFinish }) => {
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const doneRef = useRef(false);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useLayoutEffect(() => {
    const el = nodeRef.current;
    const finishOnce = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      onFinishRef.current(flying.key, flying.hazard, flying.supply);
    };

    if (!el || typeof el.animate !== 'function') {
      const t = window.setTimeout(finishOnce, 320);
      return () => window.clearTimeout(t);
    }

    const peakY = Math.min(flying.dy * 0.32, -55) - 72;
    const tilt = flying.dx >= 0 ? 14 : -14;

    const anim = el.animate(
      [
        {
          transform: 'translate3d(0px, 0px, 0) scale(1) rotate(0deg)',
          opacity: 1,
        },
        {
          transform: `translate3d(${flying.dx * 0.42}px, ${peakY}px, 0) scale(1.16) rotate(${tilt}deg)`,
          opacity: 1,
          offset: 0.42,
        },
        {
          transform: `translate3d(${flying.dx * 0.85}px, ${flying.dy * 0.8 - 18}px, 0) scale(0.86) rotate(${tilt * 1.4}deg)`,
          opacity: 0.95,
          offset: 0.78,
        },
        {
          transform: `translate3d(${flying.dx}px, ${flying.dy + 6}px, 0) scale(0.28) rotate(${tilt * 1.8}deg)`,
          opacity: 0.08,
        },
      ],
      {
        duration: 460,
        easing: 'cubic-bezier(0.22, 0.82, 0.36, 1)',
        fill: 'forwards',
      }
    );

    anim.onfinish = finishOnce;
    const fallbackTimer = window.setTimeout(finishOnce, 520);

    return () => {
      window.clearTimeout(fallbackTimer);
      anim.cancel();
    };
  }, [flying]);

  return (
    <div
      ref={nodeRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: `${flying.startLeft}px`,
        top: `${flying.startTop}px`,
        width: `${flying.width}px`,
        height: `${flying.height}px`,
        zIndex: 70,
        pointerEvents: 'none',
      }}
      className="rounded-2xl border border-[var(--amber)] bg-[var(--navy)] shadow-xl p-3 flex items-center gap-3"
    >
      <div className="w-12 h-12 rounded-xl bg-[var(--deep-blue)] flex items-center justify-center shrink-0">
        <KitItemIllustration visual={flying.supply.visual} className="w-10 h-10" />
      </div>
      <div className="min-w-0 text-left">
        <p className="text-sm font-bold text-[var(--text)] truncate">
          {flying.supply.name[language]}
        </p>
        <p className="text-xs text-[var(--text-readable-muted)] truncate">
          {flying.supply.qty[language]}
        </p>
      </div>
    </div>
  );
};

export const KitPage: React.FC = () => {
  const { selectedHazard, setSelectedHazard, language, t, reducedMotion, announce } =
    useApp();

  const [packedByHazard, setPackedByHazard] = useState<Record<HazardId, string[]>>(
    () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem(PACKED_STORAGE_KEY) || '{}'
        ) as Partial<Record<HazardId, string[]>>;
        return {
          flood: Array.isArray(saved.flood) ? saved.flood : [],
          earthquake: Array.isArray(saved.earthquake) ? saved.earthquake : [],
          fire: Array.isArray(saved.fire) ? saved.fire : [],
          landslide: Array.isArray(saved.landslide) ? saved.landslide : [],
          cyclone: Array.isArray(saved.cyclone) ? saved.cyclone : [],
          others: Array.isArray(saved.others) ? saved.others : [],
        };
      } catch {
        return {
          flood: [],
          earthquake: [],
          fire: [],
          landslide: [],
          cyclone: [],
          others: [],
        };
      }
    }
  );

  const [flyingItems, setFlyingItems] = useState<FlyingSupply[]>([]);
  const [bagPulse, setBagPulse] = useState(false);

  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const bagMouthRef = useRef<HTMLDivElement | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PACKED_STORAGE_KEY, JSON.stringify(packedByHazard));
    } catch {
      // Ignore storage write errors
    }
  }, [packedByHazard]);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  const supplies = DISASTER_KIT_LOADOUTS[selectedHazard];
  const packedIds = packedByHazard[selectedHazard] ?? [];
  const inFlightIds = useMemo(
    () => new Set(flyingItems.map((f) => f.supply.id)),
    [flyingItems]
  );

  const packedSupplies = useMemo(
    () => supplies.filter((item) => packedIds.includes(item.id)),
    [supplies, packedIds]
  );

  const packedCount = packedSupplies.length;
  const totalCount = supplies.length;
  const zipProgress = totalCount > 0 ? packedCount / totalCount : 0;
  const isAllPacked = totalCount > 0 && packedCount === totalCount;

  const leftSupplies = supplies.slice(0, Math.ceil(supplies.length / 2));
  const rightSupplies = supplies.slice(Math.ceil(supplies.length / 2));

  const triggerBagPulse = useCallback(() => {
    setBagPulse(true);
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => setBagPulse(false), 240);
  }, []);

  const commitPackedSupply = useCallback(
    (hazard: HazardId, supply: DisasterKitSupply) => {
      setPackedByHazard((prev) => {
        const current = prev[hazard] ?? [];
        if (current.includes(supply.id)) return prev;
        return {
          ...prev,
          [hazard]: [...current, supply.id],
        };
      });
      triggerBagPulse();
      announce(`${supply.name[language]} — ${t.kitBag.inBagStatus}`);
    },
    [triggerBagPulse, announce, language, t.kitBag.inBagStatus]
  );

  const handleSelectDisaster = (hazard: HazardId) => {
    setFlyingItems([]);
    setSelectedHazard(hazard);
  };

  const handleTapOutsideItem = (supply: DisasterKitSupply) => {
    if (packedIds.includes(supply.id) || inFlightIds.has(supply.id)) return;

    const itemEl = itemRefs.current.get(supply.id);
    const mouthEl = bagMouthRef.current;

    if (reducedMotion || !itemEl || !mouthEl) {
      commitPackedSupply(selectedHazard, supply);
      return;
    }

    const startRect = itemEl.getBoundingClientRect();
    const targetRect = mouthEl.getBoundingClientRect();

    const startCenterX = startRect.left + startRect.width / 2;
    const startCenterY = startRect.top + startRect.height / 2;
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;

    const key = `${supply.id}-${Date.now()}`;
    setFlyingItems((prev) => [
      ...prev,
      {
        key,
        hazard: selectedHazard,
        supply,
        startLeft: startRect.left,
        startTop: startRect.top,
        width: startRect.width,
        height: startRect.height,
        dx: targetCenterX - startCenterX,
        dy: targetCenterY - startCenterY,
      },
    ]);
  };

  const handleFlightFinish = useCallback(
    (key: string, hazard: HazardId, supply: DisasterKitSupply) => {
      setFlyingItems((prev) => prev.filter((f) => f.key !== key));
      commitPackedSupply(hazard, supply);
    },
    [commitPackedSupply]
  );

  const handleUnzipReset = () => {
    setFlyingItems([]);
    setPackedByHazard((prev) => ({
      ...prev,
      [selectedHazard]: [],
    }));
    announce(`${HAZARD_META[selectedHazard][language]} — ${t.kitBag.unzippedStatus}`);
  };

  const renderOutsideSupplySlot = (supply: DisasterKitSupply) => {
    const isPacked = packedIds.includes(supply.id);
    const isFlying = inFlightIds.has(supply.id);

    if (isPacked || isFlying) {
      return (
        <div
          key={supply.id}
          aria-hidden={isFlying}
          className="min-h-[76px] rounded-2xl border border-dashed border-[var(--border-hairline)] bg-[var(--night)]/45 px-4 py-3 flex items-center justify-between gap-3 opacity-60 transition-opacity"
        >
          <span className="text-xs sm:text-sm font-medium text-[var(--text-readable-muted)] truncate">
            {supply.name[language]}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--status-ok-text)] whitespace-nowrap shrink-0">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{t.kitBag.inBagStatus}</span>
          </span>
        </div>
      );
    }

    return (
      <button
        key={supply.id}
        ref={(node) => {
          if (node) itemRefs.current.set(supply.id, node);
          else itemRefs.current.delete(supply.id);
        }}
        type="button"
        onClick={() => handleTapOutsideItem(supply)}
        aria-label={`${supply.name[language]} (${supply.qty[language]}) — ${t.kitBag.tapHint}`}
        className="group w-full min-h-[76px] rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)] hover:bg-[var(--deep-blue)] hover:border-[var(--amber)] px-3.5 py-3 shadow-sm flex items-center gap-3.5 text-left transition-all cursor-pointer active:scale-[0.98]"
      >
        <div className="w-12 h-12 rounded-xl bg-[var(--deep-blue)] group-hover:bg-[var(--navy)] flex items-center justify-center shrink-0 transition-colors">
          <KitItemIllustration visual={supply.visual} className="w-10 h-10" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-[var(--text)] leading-snug truncate">
            {supply.name[language]}
          </p>
          <p className="text-xs text-[var(--text-readable-muted)] truncate">
            {supply.qty[language]}
          </p>
        </div>
      </button>
    );
  };

  const zipperStatusText = isAllPacked
    ? t.kitBag.zippedStatus
    : packedCount === 0
      ? t.kitBag.unzippedStatus
      : t.kitBag.zippingStatus;

  return (
    <div className="relative z-[1] w-full">
      <BackToPrepareButton />
      <section
        aria-label={t.nav.kit}
        className="w-full max-w-6xl mx-auto px-3 sm:px-6 pt-14 pb-4 sm:pb-6 min-h-[calc(100dvh-5.5rem)] flex flex-col justify-between gap-4"
      >

      {/* 1. Disaster Selection Bar */}
      <div
        role="tablist"
        aria-label={t.kitBag.selectDisaster}
        className="w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--navy)]/95 p-2 shadow-sm grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
      >
        {HAZARDS.map((hazardId) => {
          const active = selectedHazard === hazardId;
          return (
            <button
              key={hazardId}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectDisaster(hazardId)}
              className={`min-h-[48px] px-3 py-2 rounded-xl border flex items-center justify-center gap-2 text-sm font-bold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-[var(--amber)] text-[var(--on-accent)] border-[var(--amber)] shadow-sm'
                  : 'bg-[var(--night)] text-[var(--text)] border-transparent hover:bg-[var(--deep-blue)]'
              }`}
            >
              <HazardIcon hazard={hazardId} className="w-4 h-4 shrink-0" />
              <span className="truncate">{HAZARD_META[hazardId][language]}</span>
            </button>
          );
        })}
      </div>

      {/* 2. Complete-Screen Packing Arena: Bag in Center + Necessary Items Outside */}
      <div className="flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6 items-center">
          {/* Center Interactive Emergency Bag (First on Mobile/Tablet, Centered on Desktop) */}
          <div className="order-1 md:col-span-12 lg:order-2 lg:col-span-4 flex flex-col items-center text-center gap-3 py-2">
            <InteractiveBagSvg
              zipProgress={zipProgress}
              packedSupplies={packedSupplies}
              catchingPulse={bagPulse}
              reducedMotion={reducedMotion}
              mouthRef={bagMouthRef}
            />

            <div className="space-y-1">
              <p className="text-sm font-bold text-[var(--text)] tabular-nums">
                {t.kitBag.packedCount(packedCount, totalCount)}
                <span aria-hidden="true"> · </span>
                <span
                  className={
                    isAllPacked
                      ? 'text-[var(--status-ok-text)]'
                      : 'text-[var(--text-readable-muted)]'
                  }
                >
                  {zipperStatusText}
                </span>
              </p>

              <p className="text-xs text-[var(--text-readable-muted)]">
                {isAllPacked ? t.kitBag.completeNotice : t.kitBag.tapHint}
              </p>
            </div>

            {packedCount > 0 && (
              <button
                type="button"
                onClick={handleUnzipReset}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--navy)] hover:bg-[var(--deep-blue)] text-xs sm:text-sm font-bold text-[var(--text)] shadow-sm whitespace-nowrap transition-colors"
              >
                <RotateCcw className="w-4 h-4 text-[var(--amber)]" aria-hidden="true" />
                <span>{t.kitBag.unzipResetBtn}</span>
              </button>
            )}
          </div>

          {/* Necessary Items Outside the Bag (Left Wing) */}
          <div
            aria-label={t.kitBag.outsideLabel}
            className="order-2 md:col-span-6 lg:order-1 lg:col-span-4 grid grid-cols-1 gap-3"
          >
            {leftSupplies.map((supply) => renderOutsideSupplySlot(supply))}
          </div>

          {/* Necessary Items Outside the Bag (Right Wing) */}
          <div
            aria-label={t.kitBag.outsideLabel}
            className="order-3 md:col-span-6 lg:order-3 lg:col-span-4 grid grid-cols-1 gap-3"
          >
            {rightSupplies.map((supply) => renderOutsideSupplySlot(supply))}
          </div>
        </div>
      </div>

      {/* Parabolic Jumping Items Overlay Layer */}
      {flyingItems.map((flying) => (
        <FlyingSupplyNode
          key={flying.key}
          flying={flying}
          language={language}
          onFinish={handleFlightFinish}
        />
      ))}
      </section>
    </div>
  );
};
