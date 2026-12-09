import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { UI_COPY } from '../data/i18n';
import {
  MATHURA_SHELTERS,
  OFFICIAL_ALERT_LINKS,
  OFFICIAL_CONTACTS_SEED,
  SOURCES_MAPPING_REGISTRY,
} from '../data/seedData';
import { auth, googleAuthProvider, testConnection } from '../lib/firebase';
import {
  clearSyncTombstones,
  initializeAndLoadDatabase,
  readSyncTombstones,
  removeChecklistItem,
  removeContactItem,
  removeKitItem,
  replaceSyncedLocalStores,
  resetSeedDatabase,
  saveChecklistItem,
  saveContactItem,
  saveGuidesCache,
  saveKitItem,
  syncChecklistMirror,
  syncContactsMirror,
  syncKitMirror,
  writeSyncTombstones,
} from '../services/idb';
import { useGlobalVoiceControl, useReadAloud } from '../hooks/useSpeech';
import type {
  AlertFeedItem,
  ChecklistItem,
  ContactItem,
  DemoListState,
  DisasterNotification,
  GuideRecord,
  HazardId,
  KitItem,
  Language,
  PageId,
  PrepareTab,
  ShelterRecord,
  SOSGestureConfig,
  SourceMappingRow,
  SyncStatus,
  TextScale,
} from '../types';

export interface SyncUser {
  uid: string;
  email: string;
  displayName: string | null;
}

export interface AskModeConfig {
  aiMode: 'api' | 'mock';
  modeLabel: string;
}

interface AppContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  hazardTab: PrepareTab;
  setHazardTab: (tab: PrepareTab) => void;
  openHazardPage: (tab?: PrepareTab) => void;
  riskMapLevel: 'country' | 'state' | 'district';
  setRiskMapLevel: (level: 'country' | 'state' | 'district') => void;
  selectedHazard: HazardId;
  setSelectedHazard: (hazard: HazardId) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (typeof UI_COPY)['en'];
  textScale: TextScale;
  cycleTextScale: (direction: 'down' | 'reset' | 'up') => void;
  highContrast: boolean;
  setHighContrast: (v: boolean) => void;
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  panicMode: boolean;
  setPanicMode: (v: boolean) => void;
  sosOpen: boolean;
  sosTriggerReason: string;
  openSos: (reason?: string) => void;
  closeSos: () => void;
  sosGestures: SOSGestureConfig;
  setSosGestures: (next: SOSGestureConfig) => void;
  isOnline: boolean;
  simulatedOffline: boolean;
  setSimulatedOffline: (v: boolean) => void;
  demoListState: DemoListState;
  setDemoListState: (state: DemoListState) => void;
  retryLoad: () => void;
  dbReady: boolean;
  guides: GuideRecord[];
  sources: SourceMappingRow[];
  shelters: ShelterRecord[];
  alerts: AlertFeedItem[];
  askConfig: AskModeConfig;
  checklistItems: ChecklistItem[];
  kitItems: KitItem[];
  contacts: ContactItem[];
  syncUser: SyncUser | null;
  syncStatus: SyncStatus;
  isSigningIn: boolean;
  syncNotice: string | null;
  lastSyncedAt: string | null;
  signInForSync: () => Promise<void>;
  signOutSync: () => Promise<void>;
  syncNow: () => Promise<void>;
  toggleChecklistItem: (id: string) => void;
  addChecklistItem: (hazard: HazardId, label: string) => void;
  updateChecklistItem: (id: string, label: string) => void;
  deleteChecklistItem: (id: string) => void;
  addGuideStepsToChecklist: (hazard: HazardId) => number;
  addKitItem: (name: string, quantity: number, expiry: string | null) => void;
  updateKitItem: (
    id: string,
    name: string,
    quantity: number,
    expiry: string | null
  ) => void;
  deleteKitItem: (id: string) => void;
  addPersonalContact: (label: string, phone: string) => void;
  updatePersonalContact: (id: string, label: string, phone: string) => void;
  deletePersonalContact: (id: string) => void;
  resetAllDemoData: () => Promise<void>;
  notifications: DisasterNotification[];
  unreadNotificationCount: number;
  activeToastNotification: DisasterNotification | null;
  selectedNotification: DisasterNotification | null;
  isCheckingNotifications: boolean;
  openNotificationReader: (id: string) => void;
  closeNotificationReader: () => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  dismissToastNotification: () => void;
  checkForDisasterNotifications: () => Promise<void>;
  readAloud: ReturnType<typeof useReadAloud>;
  voiceControl: {
    isSupported: boolean;
    isListening: boolean;
    lastTranscript: string;
    lastAction: string;
    errorReason: 'unsupported' | 'denied' | null;
    toggle: () => void;
    stop: () => void;
  };
  liveAnnouncement: string;
  announce: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const PREFS_KEY = 'dpa_ui_prefs_v1';
const NOTIFICATIONS_KEY = 'dpa_notifications_v1';
const MAX_STORED_NOTIFICATIONS = 30;

function readStoredNotifications(): DisasterNotification[] {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DisasterNotification[]) : [];
  } catch {
    return [];
  }
}

function writeStoredNotifications(items: DisasterNotification[]): void {
  try {
    localStorage.setItem(
      NOTIFICATIONS_KEY,
      JSON.stringify(items.slice(0, MAX_STORED_NOTIFICATIONS))
    );
  } catch {
    // Ignore storage quota errors
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activePage, setActivePage] = useState<PageId>('prepare');
  const [hazardTab, setHazardTab] = useState<PrepareTab>('guide');
  const [riskMapLevel, setRiskMapLevel] = useState<
    'country' | 'state' | 'district'
  >('country');
  const [selectedHazard, setSelectedHazard] = useState<HazardId>('flood');

  const openHazardPage = useCallback((tab: PrepareTab = 'guide') => {
    setHazardTab(tab);
    setActivePage('hazard');
  }, []);
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      return saved.language === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });
  const [textScale, setTextScale] = useState<TextScale>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      if (saved.textScale === 'lg' || saved.textScale === 'xl') {
        return saved.textScale;
      }
      return 'base';
    } catch {
      return 'base';
    }
  });
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      return Boolean(saved.highContrast);
    } catch {
      return false;
    }
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      return Boolean(saved.reducedMotion);
    } catch {
      return false;
    }
  });

  const [sosGestures, setSosGestures] = useState<SOSGestureConfig>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
      return (
        saved.sosGestures ?? {
          hold2s: true,
          tripleS: true,
          shake: true,
        }
      );
    } catch {
      return { hold2s: true, tripleS: true, shake: true };
    }
  });

  const [panicMode, setPanicMode] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [sosTriggerReason, setSosTriggerReason] = useState('Manual tap');

  const [browserOnline, setBrowserOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [simulatedOffline, setSimulatedOffline] = useState(false);
  const [demoListState, setDemoListState] = useState<DemoListState>('normal');

  const [dbReady, setDbReady] = useState(false);
  const [guides, setGuides] = useState<GuideRecord[]>([]);
  const [sources, setSources] = useState<SourceMappingRow[]>(SOURCES_MAPPING_REGISTRY);
  const [shelters, setShelters] = useState<ShelterRecord[]>(MATHURA_SHELTERS);
  const [alerts, setAlerts] = useState<AlertFeedItem[]>(OFFICIAL_ALERT_LINKS);
  const [askConfig, setAskConfig] = useState<AskModeConfig>({
    aiMode: 'api',
    modeLabel: 'Gemini API (Reviewed Guides)',
  });

  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [kitItems, setKitItems] = useState<KitItem[]>([]);
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  // India disaster notifications stored locally + bottom-left toast queue + reader selection
  const [notifications, setNotifications] = useState<DisasterNotification[]>(() =>
    readStoredNotifications()
  );
  const [toastQueue, setToastQueue] = useState<DisasterNotification[]>([]);
  const [selectedNotification, setSelectedNotification] =
    useState<DisasterNotification | null>(null);
  const [isCheckingNotifications, setIsCheckingNotifications] = useState(false);

  // Optional Firebase Auth state (token stays strictly in memory)
  const [syncUser, setSyncUser] = useState<SyncUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const idTokenRef = useRef<string | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const isSigningInRef = useRef(false);
  const syncNoticeTimerRef = useRef<number | null>(null);

  const readAloud = useReadAloud(language);

  const announce = useCallback((msg: string) => {
    setLiveAnnouncement('');
    requestAnimationFrame(() => setLiveAnnouncement(msg));
  }, []);

  const isOnline = browserOnline && !simulatedOffline;

  // Startup connection check & Auth state listener
  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const token = await user.getIdToken();
          idTokenRef.current = token;
        } catch {
          idTokenRef.current = null;
        }
        setSyncUser({
          uid: user.uid,
          email: user.email ?? '',
          displayName: user.displayName,
        });
      } else {
        idTokenRef.current = null;
        setSyncUser(null);
        setSyncStatus('local');
        setLastSyncedAt(null);
      }
    });
    return () => unsub();
  }, []);

  // Load IndexedDB on mount
  useEffect(() => {
    let active = true;
    initializeAndLoadDatabase().then((data) => {
      if (!active) return;
      setGuides(data.guides);
      setChecklistItems(data.checklistItems);
      setKitItems(data.kitItems);
      setContacts(data.contacts);
      setDbReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Hydrate reviewed guides, sources, shelters, alerts, and AI mode from Express API when online
  useEffect(() => {
    if (!dbReady || !isOnline) return;
    let active = true;

    Promise.allSettled([
      fetch('/api/guides').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/sources').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/shelters').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/alerts').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/ask/config').then((r) => (r.ok ? r.json() : null)),
    ]).then(([guidesRes, sourcesRes, sheltersRes, alertsRes, askRes]) => {
      if (!active) return;

      if (
        guidesRes.status === 'fulfilled' &&
        guidesRes.value &&
        Array.isArray(guidesRes.value.guides) &&
        guidesRes.value.guides.length > 0
      ) {
        setGuides(guidesRes.value.guides);
        saveGuidesCache(guidesRes.value.guides);
      }
      if (
        sourcesRes.status === 'fulfilled' &&
        sourcesRes.value &&
        Array.isArray(sourcesRes.value.sources)
      ) {
        setSources(sourcesRes.value.sources);
      }
      if (
        sheltersRes.status === 'fulfilled' &&
        sheltersRes.value &&
        Array.isArray(sheltersRes.value.shelters)
      ) {
        setShelters(sheltersRes.value.shelters);
      }
      if (
        alertsRes.status === 'fulfilled' &&
        alertsRes.value &&
        Array.isArray(alertsRes.value.alerts)
      ) {
        setAlerts(alertsRes.value.alerts);
      }
      if (
        askRes.status === 'fulfilled' &&
        askRes.value &&
        typeof askRes.value.modeLabel === 'string'
      ) {
        setAskConfig({
          aiMode: askRes.value.aiMode === 'mock' ? 'mock' : 'api',
          modeLabel: askRes.value.modeLabel,
        });
      }
    });

    return () => {
      active = false;
    };
  }, [dbReady, isOnline]);

  // Keep stored India disaster notifications synced to localStorage and ref
  const notificationsRef = useRef<DisasterNotification[]>(notifications);
  useEffect(() => {
    notificationsRef.current = notifications;
    writeStoredNotifications(notifications);
  }, [notifications]);

  const checkForDisasterNotifications = useCallback(async () => {
    if (!isOnline) return;
    setIsCheckingNotifications(true);
    try {
      const res = await fetch('/api/disasters/live');
      if (!res.ok) return;
      const data = (await res.json()) as { items?: DisasterNotification[] };
      const incoming = Array.isArray(data.items) ? data.items : [];
      if (incoming.length === 0) return;

      const existingIds = new Set(notificationsRef.current.map((n) => n.id));
      const unseen = incoming.filter((item) => !existingIds.has(item.id));
      if (unseen.length === 0) return;

      const merged = [...unseen, ...notificationsRef.current]
        .sort(
          (a, b) =>
            new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
        )
        .slice(0, MAX_STORED_NOTIFICATIONS);

      notificationsRef.current = merged;
      setNotifications(merged);

      const candidateForToast =
        unseen.find((item) => !item.read) ?? unseen[0];
      if (candidateForToast) {
        setToastQueue((prevQ) => {
          if (prevQ.some((q) => q.id === candidateForToast.id)) return prevQ;
          return [...prevQ, candidateForToast];
        });
        announce(`New India disaster alert: ${candidateForToast.title[language]}`);
      }
    } catch {
      // Ignore transient offline/network fetch failures cleanly
    } finally {
      setIsCheckingNotifications(false);
    }
  }, [isOnline, announce, language]);

  // Fetch initial live India disaster notifications shortly after page opens and poll every 45s
  useEffect(() => {
    if (!dbReady || !isOnline) return;
    const initialTimer = window.setTimeout(() => {
      void checkForDisasterNotifications();
    }, 1200);

    const pollInterval = window.setInterval(() => {
      void checkForDisasterNotifications();
    }, 45_000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(pollInterval);
    };
  }, [dbReady, isOnline, checkForDisasterNotifications]);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  const dismissToastNotification = useCallback(() => {
    setToastQueue((prev) => prev.slice(1));
  }, []);

  const openNotificationReader = useCallback(
    (id: string) => {
      setNotifications((prev) => {
        const next = prev.map((item) =>
          item.id === id ? { ...item, read: true } : item
        );
        const found = next.find((item) => item.id === id) ?? null;
        if (found) setSelectedNotification(found);
        return next;
      });
      setToastQueue((prev) => prev.filter((item) => item.id !== id));
    },
    []
  );

  const closeNotificationReader = useCallback(() => {
    setSelectedNotification(null);
  }, []);

  const activeToastNotification = toastQueue[0] ?? null;
  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  // Keep latest mutable arrays in refs for sync execution without stale closures
  const latestDataRef = useRef({ checklistItems, kitItems, contacts });
  useEffect(() => {
    latestDataRef.current = { checklistItems, kitItems, contacts };
  }, [checklistItems, kitItems, contacts]);

  const syncNow = useCallback(async () => {
    if (!syncUser) {
      setSyncStatus('local');
      return;
    }
    if (!isOnline) {
      setSyncStatus('offline');
      return;
    }

    setSyncStatus('syncing');
    try {
      const currentUser = auth.currentUser;
      const token = currentUser ? await currentUser.getIdToken() : idTokenRef.current;
      if (!token) {
        setSyncStatus('error');
        return;
      }
      idTokenRef.current = token;

      const tombstones = readSyncTombstones();
      const { checklistItems: curChecklist, kitItems: curKit, contacts: curContacts } =
        latestDataRef.current;

      const payloadChecklist = [
        ...curChecklist.map((c) => ({ ...c, user_id: syncUser.uid })),
        ...tombstones.checklist.map((c) => ({
          ...c,
          user_id: syncUser.uid,
          deleted: true,
        })),
      ];
      const payloadKit = [
        ...curKit.map((k) => ({ ...k, user_id: syncUser.uid })),
        ...tombstones.kit.map((k) => ({
          ...k,
          user_id: syncUser.uid,
          deleted: true,
        })),
      ];
      const payloadContacts = [
        ...curContacts
          .filter((c) => !c.is_official)
          .map((c) => ({ ...c, user_id: syncUser.uid })),
        ...tombstones.contacts.map((c) => ({
          ...c,
          user_id: syncUser.uid,
          deleted: true,
        })),
      ];

      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          checklistItems: payloadChecklist,
          kitItems: payloadKit,
          contacts: payloadContacts,
        }),
      });

      if (!res.ok) {
        throw new Error(`Sync failed (${res.status})`);
      }

      const data = (await res.json()) as {
        syncedAt: string;
        checklistItems: ChecklistItem[];
        kitItems: KitItem[];
        contacts: ContactItem[];
      };

      const activeChecklist = data.checklistItems.filter((c) => !c.deleted);
      const activeKit = data.kitItems.filter((k) => !k.deleted);
      const activePersonalContacts = data.contacts.filter(
        (c) => !c.deleted && !c.is_official
      );
      const mergedContacts = [...OFFICIAL_CONTACTS_SEED, ...activePersonalContacts];

      clearSyncTombstones();
      setChecklistItems(activeChecklist);
      setKitItems(activeKit);
      setContacts(mergedContacts);
      await replaceSyncedLocalStores({
        checklistItems: activeChecklist,
        kitItems: activeKit,
        contacts: mergedContacts,
      });

      setLastSyncedAt(data.syncedAt);
      setSyncStatus('synced');
      announce('Cloud sync complete');
    } catch {
      setSyncStatus('error');
    }
  }, [syncUser, isOnline, announce]);

  // Schedule a debounced sync whenever signed in and online
  const scheduleSync = useCallback(() => {
    if (!syncUser) return;
    if (!isOnline) {
      setSyncStatus('offline');
      return;
    }
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      syncNow();
    }, 1200);
  }, [syncUser, isOnline, syncNow]);

  // Automatically sync when signing in or regaining connectivity
  useEffect(() => {
    if (dbReady && syncUser && isOnline) {
      syncNow();
    } else if (syncUser && !isOnline) {
      setSyncStatus('offline');
    }
  }, [dbReady, syncUser, isOnline, syncNow]);

  const showSyncNotice = useCallback((message: string) => {
    setSyncNotice(message);
    if (syncNoticeTimerRef.current !== null) {
      window.clearTimeout(syncNoticeTimerRef.current);
    }
    syncNoticeTimerRef.current = window.setTimeout(() => {
      setSyncNotice(null);
      syncNoticeTimerRef.current = null;
    }, 6000);
  }, []);

  const signInForSync = useCallback(async () => {
    if (!isOnline) {
      const msg = UI_COPY[language].sync.needsInternetSync;
      showSyncNotice(msg);
      announce(msg);
      return;
    }
    if (isSigningInRef.current) {
      return;
    }
    isSigningInRef.current = true;
    setIsSigningIn(true);
    setSyncNotice(null);
    if (syncNoticeTimerRef.current !== null) {
      window.clearTimeout(syncNoticeTimerRef.current);
      syncNoticeTimerRef.current = null;
    }
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const token = await cred.user.getIdToken();
      idTokenRef.current = token;
      setSyncUser({
        uid: cred.user.uid,
        email: cred.user.email ?? '',
        displayName: cred.user.displayName,
      });
      setSyncNotice(null);
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code ?? '')
          : '';

      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        setSyncStatus('local');
        const msg = UI_COPY[language].sync.signInCancelled;
        showSyncNotice(msg);
        announce(msg);
      } else if (code === 'auth/popup-blocked') {
        setSyncStatus('local');
        const msg = UI_COPY[language].sync.popupBlocked;
        showSyncNotice(msg);
        announce(msg);
      } else if (code === 'auth/network-request-failed') {
        setSyncStatus('offline');
        const msg = UI_COPY[language].sync.needsInternetSync;
        showSyncNotice(msg);
        announce(msg);
      } else {
        console.warn('Google sign-in unavailable:', code || err);
        setSyncStatus('local');
        const msg = UI_COPY[language].sync.signInFailed;
        showSyncNotice(msg);
        announce(msg);
      }
    } finally {
      isSigningInRef.current = false;
      setIsSigningIn(false);
    }
  }, [isOnline, language, announce, showSyncNotice]);

  const signOutSync = useCallback(async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignore transient sign-out failures and clear local session cleanly
    }
    idTokenRef.current = null;
    setSyncUser(null);
    setSyncStatus('local');
    setSyncNotice(null);
    setLastSyncedAt(null);
  }, []);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
      if (syncNoticeTimerRef.current !== null) {
        window.clearTimeout(syncNoticeTimerRef.current);
      }
    };
  }, []);

  // Synchronous write-through mirror to prevent race conditions on immediate reload
  useEffect(() => {
    if (dbReady) syncChecklistMirror(checklistItems);
  }, [dbReady, checklistItems]);

  useEffect(() => {
    if (dbReady) syncKitMirror(kitItems);
  }, [dbReady, kitItems]);

  useEffect(() => {
    if (dbReady) syncContactsMirror(contacts);
  }, [dbReady, contacts]);

  // Sync HTML attributes & preferences
  useEffect(() => {
    const html = document.documentElement;
    html.lang = language === 'hi' ? 'hi' : 'en';
    html.classList.remove('font-scale-base', 'font-scale-lg', 'font-scale-xl');
    html.classList.add(`font-scale-${textScale}`);
    html.classList.toggle('high-contrast', highContrast);
    html.classList.toggle('reduce-motion', reducedMotion);

    try {
      localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({
          language,
          textScale,
          highContrast,
          reducedMotion,
          sosGestures,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [language, textScale, highContrast, reducedMotion, sosGestures]);

  // Listen to native network events
  useEffect(() => {
    const onOnline = () => setBrowserOnline(true);
    const onOffline = () => setBrowserOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const openSos = useCallback((reason = 'SOS button') => {
    setSosTriggerReason(reason);
    setSosOpen(true);
  }, []);

  const closeSos = useCallback(() => {
    setSosOpen(false);
  }, []);

  // Triple 'S' key SOS trigger (configurable)
  const sPressTimestamps = useRef<number[]>([]);
  useEffect(() => {
    if (!sosGestures.tripleS) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key.toLowerCase() === 's') {
        const now = Date.now();
        sPressTimestamps.current = sPressTimestamps.current
          .filter((ts) => now - ts < 1400)
          .concat(now);
        if (sPressTimestamps.current.length >= 3) {
          sPressTimestamps.current = [];
          openSos('Pressed S key 3 times');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sosGestures.tripleS, openSos]);

  // Device shake SOS trigger (configurable)
  useEffect(() => {
    if (!sosGestures.shake || typeof window === 'undefined') return;
    let lastShake = 0;
    const onMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;
      const total =
        Math.abs(acc.x ?? 0) + Math.abs(acc.y ?? 0) + Math.abs(acc.z ?? 0);
      if (total > 34) {
        const now = Date.now();
        if (now - lastShake > 2500) {
          lastShake = now;
          openSos('Shake gesture');
        }
      }
    };
    window.addEventListener('devicemotion', onMotion);
    return () => window.removeEventListener('devicemotion', onMotion);
  }, [sosGestures.shake, openSos]);

  const cycleTextScale = useCallback((direction: 'down' | 'reset' | 'up') => {
    if (direction === 'reset') {
      setTextScale('base');
      return;
    }
    setTextScale((prev) => {
      if (direction === 'up') {
        return prev === 'base' ? 'lg' : 'xl';
      }
      return prev === 'xl' ? 'lg' : 'base';
    });
  }, []);

  const retryLoad = useCallback(() => {
    setDemoListState('loading');
    setTimeout(() => {
      setDemoListState('normal');
    }, 350);
  }, []);

  const toggleChecklistItem = useCallback(
    (id: string) => {
      setChecklistItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const updated: ChecklistItem = {
            ...item,
            completed: !item.completed,
            updated_at: new Date().toISOString(),
          };
          saveChecklistItem(updated);
          announce(
            `${updated.label}: ${updated.completed ? 'Done' : 'Not done'}`
          );
          return updated;
        })
      );
      scheduleSync();
    },
    [announce, scheduleSync]
  );

  const addChecklistItem = useCallback(
    (hazard: HazardId, label: string) => {
      const trimmed = label.trim();
      const newItem: ChecklistItem = {
        id: `chk-custom-${Date.now()}`,
        user_id: syncUser?.uid ?? 'local-user',
        guide_id: `guide-${hazard}`,
        hazard,
        label: trimmed,
        completed: false,
        is_custom: true,
        sort_order: Date.now(),
        updated_at: new Date().toISOString(),
      };
      setChecklistItems((prev) => [...prev, newItem]);
      saveChecklistItem(newItem);
      announce(`Added ${trimmed}`);
      scheduleSync();
    },
    [syncUser, announce, scheduleSync]
  );

  const updateChecklistItem = useCallback(
    (id: string, label: string) => {
      const trimmed = label.trim();
      setChecklistItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const updated: ChecklistItem = {
            ...item,
            label: trimmed,
            labelHi: undefined,
            updated_at: new Date().toISOString(),
          };
          saveChecklistItem(updated);
          return updated;
        })
      );
      announce(`Updated ${trimmed}`);
      scheduleSync();
    },
    [announce, scheduleSync]
  );

  const deleteChecklistItem = useCallback(
    (id: string) => {
      setChecklistItems((prev) => {
        const target = prev.find((item) => item.id === id);
        if (target && syncUser) {
          const tomb = readSyncTombstones();
          tomb.checklist = [
            ...tomb.checklist.filter((c) => c.id !== id),
            {
              id: target.id,
              hazard: target.hazard,
              label: target.label,
              guide_id: target.guide_id,
              completed: target.completed,
              is_custom: target.is_custom,
              sort_order: target.sort_order,
              updated_at: new Date().toISOString(),
            },
          ];
          writeSyncTombstones(tomb);
        }
        return prev.filter((item) => item.id !== id);
      });
      removeChecklistItem(id);
      scheduleSync();
    },
    [syncUser, scheduleSync]
  );

  const addGuideStepsToChecklist = useCallback(
    (hazard: HazardId) => {
      const guide = guides.find((g) => g.hazard === hazard);
      if (!guide) return 0;
      const allSteps = [
        ...guide.steps.before,
        ...guide.steps.during,
        ...guide.steps.after,
      ];
      const currentList = latestDataRef.current.checklistItems;
      const existingLabels = new Set(
        currentList
          .filter((item) => item.hazard === hazard)
          .map((item) => item.label.toLowerCase())
      );

      const newItems: ChecklistItem[] = [];
      allSteps.forEach((step, idx) => {
        const cleanLabel = step.en.trim().slice(0, 100);
        if (!cleanLabel) return;
        if (!existingLabels.has(cleanLabel.toLowerCase())) {
          existingLabels.add(cleanLabel.toLowerCase());
          const item: ChecklistItem = {
            id: `chk-${hazard}-guide-${Date.now()}-${idx}`,
            user_id: syncUser?.uid ?? 'local-user',
            guide_id: guide.id,
            hazard,
            label: cleanLabel,
            labelHi: step.hi.trim().slice(0, 200),
            completed: false,
            is_custom: false,
            sort_order: currentList.length + idx + 1,
            updated_at: new Date().toISOString(),
          };
          newItems.push(item);
          saveChecklistItem(item);
        }
      });

      if (newItems.length > 0) {
        setChecklistItems((prev) => {
          const prevLabels = new Set(
            prev
              .filter((item) => item.hazard === hazard)
              .map((item) => item.label.toLowerCase())
          );
          const uniqueToAdd = newItems.filter(
            (n) => !prevLabels.has(n.label.toLowerCase())
          );
          return uniqueToAdd.length > 0 ? [...prev, ...uniqueToAdd] : prev;
        });
        scheduleSync();
      }
      return newItems.length;
    },
    [guides, syncUser, scheduleSync]
  );

  const addKitItem = useCallback(
    (name: string, quantity: number, expiry: string | null) => {
      const item: KitItem = {
        id: `kit-${Date.now()}`,
        user_id: syncUser?.uid ?? 'local-user',
        name: name.trim(),
        quantity,
        expiry,
        updated_at: new Date().toISOString(),
      };
      setKitItems((prev) => [...prev, item]);
      saveKitItem(item);
      announce(`Saved ${item.name}`);
      scheduleSync();
    },
    [syncUser, announce, scheduleSync]
  );

  const updateKitItem = useCallback(
    (id: string, name: string, quantity: number, expiry: string | null) => {
      setKitItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const updated: KitItem = {
            ...item,
            name: name.trim(),
            quantity,
            expiry,
            updated_at: new Date().toISOString(),
          };
          saveKitItem(updated);
          return updated;
        })
      );
      announce(`Updated ${name.trim()}`);
      scheduleSync();
    },
    [announce, scheduleSync]
  );

  const deleteKitItem = useCallback(
    (id: string) => {
      setKitItems((prev) => {
        const target = prev.find((item) => item.id === id);
        if (target && syncUser) {
          const tomb = readSyncTombstones();
          tomb.kit = [
            ...tomb.kit.filter((k) => k.id !== id),
            {
              id: target.id,
              name: target.name,
              quantity: target.quantity,
              expiry: target.expiry,
              updated_at: new Date().toISOString(),
            },
          ];
          writeSyncTombstones(tomb);
        }
        return prev.filter((item) => item.id !== id);
      });
      removeKitItem(id);
      scheduleSync();
    },
    [syncUser, scheduleSync]
  );

  const addPersonalContact = useCallback(
    (label: string, phone: string) => {
      const item: ContactItem = {
        id: `per-${Date.now()}`,
        user_id: syncUser?.uid ?? 'local-user',
        label: label.trim(),
        phone,
        is_official: false,
        category: 'personal',
        updated_at: new Date().toISOString(),
      };
      setContacts((prev) => [...prev, item]);
      saveContactItem(item);
      announce(`Saved contact ${item.label}`);
      scheduleSync();
    },
    [syncUser, announce, scheduleSync]
  );

  const updatePersonalContact = useCallback(
    (id: string, label: string, phone: string) => {
      setContacts((prev) =>
        prev.map((c) => {
          if (c.id !== id || c.is_official) return c;
          const updated: ContactItem = {
            ...c,
            label: label.trim(),
            phone,
            updated_at: new Date().toISOString(),
          };
          saveContactItem(updated);
          return updated;
        })
      );
      scheduleSync();
    },
    [scheduleSync]
  );

  const deletePersonalContact = useCallback(
    (id: string) => {
      setContacts((prev) => {
        const target = prev.find((c) => c.id === id && !c.is_official);
        if (target && syncUser) {
          const tomb = readSyncTombstones();
          tomb.contacts = [
            ...tomb.contacts.filter((c) => c.id !== id),
            {
              id: target.id,
              label: target.label,
              phone: target.phone,
              is_official: false,
              category: 'personal',
              updated_at: new Date().toISOString(),
            },
          ];
          writeSyncTombstones(tomb);
        }
        return prev.filter((c) => c.id !== id || c.is_official);
      });
      removeContactItem(id);
      scheduleSync();
    },
    [syncUser, scheduleSync]
  );

  const resetAllDemoData = useCallback(async () => {
    const fresh = await resetSeedDatabase();
    setGuides(fresh.guides);
    setChecklistItems(fresh.checklistItems);
    setKitItems(fresh.kitItems);
    setContacts(fresh.contacts);
    setNotifications([]);
    setToastQueue([]);
    setSelectedNotification(null);
    writeStoredNotifications([]);
    setDemoListState('normal');
    setSimulatedOffline(false);
    announce('Demo data restored');
  }, [announce]);

  const [lastVoiceAction, setLastVoiceAction] = useState('');
  const stopVoiceRef = useRef<() => void>(() => {});
  const voiceStateRef = useRef({
    activePage,
    selectedHazard,
    checklistItems,
    language,
    reducedMotion,
    highContrast,
  });

  useEffect(() => {
    voiceStateRef.current = {
      activePage,
      selectedHazard,
      checklistItems,
      language,
      reducedMotion,
      highContrast,
    };
  }, [
    activePage,
    selectedHazard,
    checklistItems,
    language,
    reducedMotion,
    highContrast,
  ]);

  const tryClickMatchingControl = useCallback((rawLower: string): string | null => {
    if (typeof document === 'undefined') return null;
    const cleaned = rawLower
      .replace(
        /^(please\s+)?(click|tap|press|open|select|go to|show|खोलें|दबाएं|चुनें)\s+/i,
        ''
      )
      .trim();
    if (cleaned.length < 2) return null;

    const candidates = Array.from(
      document.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [role="tab"], [role="button"]'
      )
    );

    const exact = candidates.find((el) => {
      if (el.offsetParent === null && el.getClientRects().length === 0) {
        return false;
      }
      const label = (
        el.getAttribute('aria-label') ||
        el.innerText ||
        el.textContent ||
        ''
      )
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
      return label === cleaned;
    });

    const partial =
      exact ??
      candidates.find((el) => {
        if (el.offsetParent === null && el.getClientRects().length === 0) {
          return false;
        }
        const label = (
          el.getAttribute('aria-label') ||
          el.innerText ||
          el.textContent ||
          ''
        )
          .replace(/\s+/g, ' ')
          .trim()
          .toLowerCase();
        return label.length > 0 && label.includes(cleaned);
      });

    if (partial) {
      const displayText = (
        partial.getAttribute('aria-label') ||
        partial.innerText ||
        partial.textContent ||
        cleaned
      )
        .replace(/\s+/g, ' ')
        .trim();
      partial.click();
      return displayText;
    }
    return null;
  }, []);

  const handleGlobalVoiceCommand = useCallback(
    (transcript: string) => {
      const lower = transcript.trim().toLowerCase();
      if (!lower) return;
      const snap = voiceStateRef.current;

      const report = (actionLabel: string) => {
        setLastVoiceAction(actionLabel);
        announce(actionLabel);
      };

      // 1. Stop Voice Control itself
      if (
        /\b(stop voice|voice off|turn off voice|disable voice)\b/.test(lower) ||
        lower.includes('वॉइस बंद') ||
        lower.includes('वॉइस नियंत्रण बंद') ||
        lower.includes('आवाज़ बंद')
      ) {
        stopVoiceRef.current();
        report(snap.language === 'hi' ? 'वॉइस नियंत्रण बंद' : 'Voice control off');
        return;
      }

      // 2. Panic Mode & SOS
      if (
        /\b(exit panic|close panic|stop panic)\b/.test(lower) ||
        lower.includes('पैनिक मोड बंद') ||
        lower.includes('पैनिक बंद')
      ) {
        setPanicMode(false);
        report('Exited Panic Mode');
        return;
      }
      if (/\bpanic\b/.test(lower) || lower.includes('पैनिक')) {
        setPanicMode(true);
        report('Opened Panic Mode');
        return;
      }
      if (
        /\b(close sos|cancel sos|exit sos)\b/.test(lower) ||
        lower.includes('sos बंद')
      ) {
        closeSos();
        report('Closed SOS');
        return;
      }
      if (
        /\b(sos|emergency|help me|call 112)\b/.test(lower) ||
        lower.includes('बचाव') ||
        lower.includes('आपातकाल')
      ) {
        openSos('Voice command');
        report('Opened SOS');
        return;
      }

      // 3. Accessibility & Display Controls
      if (
        /\b(stop reading|stop audio|quiet|silence)\b/.test(lower) ||
        lower.includes('पढ़ना रोकें')
      ) {
        readAloud.stop();
        report('Stopped reading');
        return;
      }
      if (
        /\b(read aloud|read page|read screen|read this)\b/.test(lower) ||
        lower.includes('पढ़कर सुनाएं')
      ) {
        readAloud.readVisiblePage();
        report('Reading page aloud');
        return;
      }
      if (
        /\b(hindi|switch to hindi)\b/.test(lower) ||
        lower.includes('हिन्दी') ||
        lower.includes('हिंदी')
      ) {
        setLanguage('hi');
        report('भाषा: हिन्दी');
        return;
      }
      if (
        /\b(english|switch to english)\b/.test(lower) ||
        lower.includes('अंग्रेजी') ||
        lower.includes('इंग्लिश')
      ) {
        setLanguage('en');
        report('Language: English');
        return;
      }
      if (
        /\b(increase text|larger text|bigger text|zoom in|font up)\b/.test(
          lower
        ) ||
        lower.includes('बड़ा फ़ॉन्ट')
      ) {
        cycleTextScale('up');
        report('Increased text size');
        return;
      }
      if (
        /\b(decrease text|smaller text|zoom out|font down)\b/.test(lower) ||
        lower.includes('छोटा फ़ॉन्ट')
      ) {
        cycleTextScale('down');
        report('Decreased text size');
        return;
      }
      if (/\b(reset text|normal text|default text)\b/.test(lower)) {
        cycleTextScale('reset');
        report('Reset text size');
        return;
      }
      if (
        /\b(normal contrast|light mode|off contrast|disable contrast)\b/.test(
          lower
        )
      ) {
        setHighContrast(false);
        report('Normal contrast');
        return;
      }
      if (
        /\b(high contrast|dark mode|contrast)\b/.test(lower) ||
        lower.includes('उच्च कंट्रास्ट')
      ) {
        const next = lower.includes('toggle') ? !snap.highContrast : true;
        setHighContrast(next);
        report(next ? 'High contrast on' : 'Normal contrast');
        return;
      }
      if (/\b(enable motion|normal motion)\b/.test(lower)) {
        setReducedMotion(false);
        report('Normal motion');
        return;
      }
      if (
        /\b(reduce motion|less motion)\b/.test(lower) ||
        lower.includes('कम एनीमेशन')
      ) {
        setReducedMotion(true);
        report('Reduced motion on');
        return;
      }

      // 4. Risk Map Levels (Prepare Page)
      if (
        /\b(india map|country map)\b/.test(lower) ||
        lower.includes('भारत नक्शा') ||
        lower.includes('भारत मानचित्र')
      ) {
        setActivePage('prepare');
        setRiskMapLevel('country');
        report('Risk map: India');
        return;
      }
      if (
        /\b(state map)\b/.test(lower) ||
        lower.includes('राज्य नक्शा') ||
        lower.includes('राज्य मानचित्र')
      ) {
        setActivePage('prepare');
        setRiskMapLevel('state');
        report('Risk map: State');
        return;
      }
      if (
        /\b(district map|mathura map)\b/.test(lower) ||
        lower.includes('जिला नक्शा') ||
        lower.includes('मथुरा मानचित्र')
      ) {
        setActivePage('prepare');
        setRiskMapLevel('district');
        report('Risk map: Mathura District');
        return;
      }

      // 5. Hazard Inner Tabs
      if (
        /\b(stay calm|calm|breathing)\b/.test(lower) ||
        lower.includes('शांत रहें')
      ) {
        openHazardPage('calm');
        report('Opened Stay Calm');
        return;
      }
      if (
        /\b(ask tab|open ask|ask assistant|ask question)\b/.test(lower) ||
        lower.includes('पूछें')
      ) {
        openHazardPage('ask');
        report('Opened Ask');
        return;
      }
      if (
        /\b(shelters|shelter|map and shelters|open map)\b/.test(lower) ||
        lower.includes('आश्रय') ||
        lower.includes('नक्शा और आश्रय')
      ) {
        openHazardPage('map');
        report('Opened Map & Shelters');
        return;
      }
      if (/\b(guide tab|open guide)\b/.test(lower)) {
        openHazardPage('guide');
        report('Opened Hazard Guide');
        return;
      }

      // 6. Notifications
      if (
        /\b(check updates|refresh alerts|check alerts)\b/.test(lower) ||
        lower.includes('ताज़ा जांचें')
      ) {
        void checkForDisasterNotifications();
        report('Checking updates');
        return;
      }
      if (
        /\b(mark all read|read all alerts)\b/.test(lower) ||
        lower.includes('सभी पठित करें')
      ) {
        markAllNotificationsRead();
        report('Marked all alerts read');
        return;
      }
      if (
        /\b(dismiss alert|dismiss popup)\b/.test(lower) ||
        lower.includes('पॉप-अप हटाएं')
      ) {
        dismissToastNotification();
        report('Dismissed popup');
        return;
      }
      if (/\b(close notification|close alert)\b/.test(lower)) {
        closeNotificationReader();
        report('Closed notification');
        return;
      }

      // 7. Page Navigation
      if (
        /\b(prepare|home|dashboard|disaster trends)\b/.test(lower) ||
        lower.includes('तैयारी') ||
        lower.includes('होम') ||
        lower.includes('आपदा रुझान')
      ) {
        setActivePage('prepare');
        report('Opened Disaster Trends');
        return;
      }
      if (
        /\b(checklist|tasks)\b/.test(lower) ||
        lower.includes('मेरी सूची') ||
        lower.includes('सूची')
      ) {
        setActivePage('checklist');
        report('Opened My Checklist');
        return;
      }
      if (
        /\b(emergency kit|kit|bag)\b/.test(lower) ||
        lower.includes('आपात किट') ||
        lower.includes('किट')
      ) {
        setActivePage('kit');
        report('Opened Emergency Kit');
        return;
      }
      if (
        /\b(contacts|contact|helpline|helplines)\b/.test(lower) ||
        lower.includes('संपर्क') ||
        lower.includes('हेल्पलाइन')
      ) {
        setActivePage('contacts');
        report('Opened Contacts');
        return;
      }
      if (/\b(sources|source)\b/.test(lower) || lower.includes('स्रोत')) {
        setActivePage('sources');
        report('Opened Sources');
        return;
      }
      if (
        /\b(hazard|hazards|safety guide|guides)\b/.test(lower) ||
        lower.includes('आपदा')
      ) {
        setActivePage('hazard');
        report('Opened Hazard');
        return;
      }

      // 8. Hazard Selection
      const hazardMap: Array<{ id: HazardId; pattern: RegExp; hi: string }> = [
        { id: 'flood', pattern: /\b(flood|floods)\b/, hi: 'बाढ़' },
        { id: 'earthquake', pattern: /\b(earthquake|quake)\b/, hi: 'भूकंप' },
        { id: 'fire', pattern: /\b(fire)\b/, hi: 'आग' },
        { id: 'landslide', pattern: /\b(landslide)\b/, hi: 'भूस्खलन' },
        { id: 'cyclone', pattern: /\b(cyclone|storm)\b/, hi: 'चक्रवात' },
        {
          id: 'others',
          pattern: /\b(others|other hazard|heatwave)\b/,
          hi: 'अन्य',
        },
      ];
      const matchedHazard = hazardMap.find(
        (h) => h.pattern.test(lower) || lower.includes(h.hi)
      );
      if (matchedHazard) {
        setSelectedHazard(matchedHazard.id);
        if (snap.activePage !== 'checklist' && snap.activePage !== 'hazard') {
          setActivePage('hazard');
        }
        report(`Hazard: ${matchedHazard.id}`);
        return;
      }

      // 9. Checklist Commands
      if (/\b(add steps|add guide steps)\b/.test(lower)) {
        const added = addGuideStepsToChecklist(snap.selectedHazard);
        report(`Added ${added} steps`);
        return;
      }
      if (/\b(mark next done|complete next|next done)\b/.test(lower)) {
        const nextPending = snap.checklistItems.find(
          (i) => i.hazard === snap.selectedHazard && !i.completed
        );
        if (nextPending) {
          toggleChecklistItem(nextPending.id);
          report(`Done: ${nextPending.label}`);
          return;
        }
      }
      if (/\b(read next)\b/.test(lower) || lower.includes('अगला पढ़ें')) {
        const hazardList = snap.checklistItems.filter(
          (i) => i.hazard === snap.selectedHazard
        );
        const nextPending = hazardList.find((i) => !i.completed) ?? hazardList[0];
        if (nextPending) {
          const text =
            snap.language === 'hi' && nextPending.labelHi
              ? nextPending.labelHi
              : nextPending.label;
          readAloud.speakText(text);
          report(text);
          return;
        }
      }

      // 10. Scroll Controls
      const behavior = snap.reducedMotion ? 'auto' : 'smooth';
      if (
        /\b(scroll down|go down|page down|down)\b/.test(lower) ||
        lower.includes('नीचे')
      ) {
        window.scrollBy({ top: 380, behavior });
        report('Scrolled down');
        return;
      }
      if (
        /\b(scroll up|go up|page up|up)\b/.test(lower) ||
        lower.includes('ऊपर')
      ) {
        window.scrollBy({ top: -380, behavior });
        report('Scrolled up');
        return;
      }
      if (/\b(scroll to top|go to top|top)\b/.test(lower)) {
        window.scrollTo({ top: 0, behavior });
        report('Top of page');
        return;
      }
      if (/\b(scroll to bottom|go to bottom|bottom)\b/.test(lower)) {
        window.scrollTo({
          top: document.documentElement.scrollHeight,
          behavior,
        });
        report('Bottom of page');
        return;
      }

      // 11. Generic Visible Button / Link / Tab Clicker
      const clickedLabel = tryClickMatchingControl(lower);
      if (clickedLabel) {
        report(`Clicked: ${clickedLabel}`);
        return;
      }

      setLastVoiceAction(transcript);
    },
    [
      announce,
      setPanicMode,
      closeSos,
      openSos,
      readAloud,
      setLanguage,
      cycleTextScale,
      setHighContrast,
      setReducedMotion,
      setActivePage,
      setRiskMapLevel,
      openHazardPage,
      checkForDisasterNotifications,
      markAllNotificationsRead,
      dismissToastNotification,
      closeNotificationReader,
      setSelectedHazard,
      addGuideStepsToChecklist,
      toggleChecklistItem,
      tryClickMatchingControl,
    ]
  );

  const rawVoiceControl = useGlobalVoiceControl(
    language,
    handleGlobalVoiceCommand
  );

  useEffect(() => {
    stopVoiceRef.current = rawVoiceControl.stop;
  }, [rawVoiceControl.stop]);

  const voiceControl = useMemo(
    () => ({
      isSupported: rawVoiceControl.isSupported,
      isListening: rawVoiceControl.isListening,
      lastTranscript: rawVoiceControl.lastTranscript,
      lastAction: lastVoiceAction,
      errorReason: rawVoiceControl.errorReason,
      toggle: rawVoiceControl.toggle,
      stop: rawVoiceControl.stop,
    }),
    [
      rawVoiceControl.isSupported,
      rawVoiceControl.isListening,
      rawVoiceControl.lastTranscript,
      lastVoiceAction,
      rawVoiceControl.errorReason,
      rawVoiceControl.toggle,
      rawVoiceControl.stop,
    ]
  );

  const t = UI_COPY[language];

  const value = useMemo<AppContextValue>(
    () => ({
      activePage,
      setActivePage,
      hazardTab,
      setHazardTab,
      openHazardPage,
      riskMapLevel,
      setRiskMapLevel,
      selectedHazard,
      setSelectedHazard,
      language,
      setLanguage,
      t,
      textScale,
      cycleTextScale,
      highContrast,
      setHighContrast,
      reducedMotion,
      setReducedMotion,
      panicMode,
      setPanicMode,
      sosOpen,
      sosTriggerReason,
      openSos,
      closeSos,
      sosGestures,
      setSosGestures,
      isOnline,
      simulatedOffline,
      setSimulatedOffline,
      demoListState,
      setDemoListState,
      retryLoad,
      dbReady,
      guides,
      sources,
      shelters,
      alerts,
      askConfig,
      checklistItems,
      kitItems,
      contacts,
      syncUser,
      syncStatus,
      isSigningIn,
      syncNotice,
      lastSyncedAt,
      signInForSync,
      signOutSync,
      syncNow,
      toggleChecklistItem,
      addChecklistItem,
      updateChecklistItem,
      deleteChecklistItem,
      addGuideStepsToChecklist,
      addKitItem,
      updateKitItem,
      deleteKitItem,
      addPersonalContact,
      updatePersonalContact,
      deletePersonalContact,
      resetAllDemoData,
      notifications,
      unreadNotificationCount,
      activeToastNotification,
      selectedNotification,
      isCheckingNotifications,
      openNotificationReader,
      closeNotificationReader,
      markNotificationRead,
      markAllNotificationsRead,
      dismissToastNotification,
      checkForDisasterNotifications,
      readAloud,
      voiceControl,
      liveAnnouncement,
      announce,
    }),
    [
      activePage,
      hazardTab,
      openHazardPage,
      riskMapLevel,
      selectedHazard,
      language,
      t,
      textScale,
      cycleTextScale,
      highContrast,
      reducedMotion,
      panicMode,
      sosOpen,
      sosTriggerReason,
      openSos,
      closeSos,
      sosGestures,
      isOnline,
      simulatedOffline,
      demoListState,
      retryLoad,
      dbReady,
      guides,
      sources,
      shelters,
      alerts,
      askConfig,
      checklistItems,
      kitItems,
      contacts,
      syncUser,
      syncStatus,
      isSigningIn,
      syncNotice,
      lastSyncedAt,
      signInForSync,
      signOutSync,
      syncNow,
      toggleChecklistItem,
      addChecklistItem,
      updateChecklistItem,
      deleteChecklistItem,
      addGuideStepsToChecklist,
      addKitItem,
      updateKitItem,
      deleteKitItem,
      addPersonalContact,
      updatePersonalContact,
      deletePersonalContact,
      resetAllDemoData,
      notifications,
      unreadNotificationCount,
      activeToastNotification,
      selectedNotification,
      isCheckingNotifications,
      openNotificationReader,
      closeNotificationReader,
      markNotificationRead,
      markAllNotificationsRead,
      dismissToastNotification,
      checkForDisasterNotifications,
      readAloud,
      voiceControl,
      liveAnnouncement,
      announce,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
