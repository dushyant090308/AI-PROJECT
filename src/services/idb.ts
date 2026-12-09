import {
  INITIAL_CHECKLIST_ITEMS,
  INITIAL_KIT_ITEMS,
  INITIAL_PERSONAL_CONTACTS,
  OFFICIAL_CONTACTS_SEED,
  REVIEWED_GUIDES,
} from '../data/seedData';
import type {
  ChecklistItem,
  ContactItem,
  GuideRecord,
  KitItem,
} from '../types';

const DB_NAME = 'dpa_offline_db';
const DB_VERSION = 1;

const STORES = {
  GUIDES: 'guides_cache',
  CHECKLIST: 'checklist_items',
  KIT: 'kit_items',
  CONTACTS: 'contacts',
} as const;

const LS_MIRROR = {
  CHECKLIST: 'dpa_mirror_checklist_v1',
  KIT: 'dpa_mirror_kit_v1',
  CONTACTS: 'dpa_mirror_contacts_v1',
} as const;

type StoreName = (typeof STORES)[keyof typeof STORES];

function readMirror<T>(key: string): T[] | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : null;
  } catch {
    return null;
  }
}

function writeMirror<T>(key: string, items: T[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore quota errors
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORES.GUIDES)) {
        db.createObjectStore(STORES.GUIDES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.CHECKLIST)) {
        db.createObjectStore(STORES.CHECKLIST, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.KIT)) {
        db.createObjectStore(STORES.KIT, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.CONTACTS)) {
        db.createObjectStore(STORES.CONTACTS, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

async function getAllFromStore<T>(storeName: StoreName): Promise<T[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

async function putInStore<T>(storeName: StoreName, item: T): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function deleteFromStore(storeName: StoreName, id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function replaceStoreData<T>(
  storeName: StoreName,
  items: T[]
): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    store.clear();
    for (const item of items) {
      store.put(item);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function initializeAndLoadDatabase(): Promise<{
  guides: GuideRecord[];
  checklistItems: ChecklistItem[];
  kitItems: KitItem[];
  contacts: ContactItem[];
}> {
  const seedContacts = [...OFFICIAL_CONTACTS_SEED, ...INITIAL_PERSONAL_CONTACTS];

  try {
    let guides = await getAllFromStore<GuideRecord>(STORES.GUIDES);
    if (guides.length === 0) {
      await replaceStoreData(STORES.GUIDES, REVIEWED_GUIDES);
      guides = REVIEWED_GUIDES;
    }

    const mirrorChecklist = readMirror<ChecklistItem>(LS_MIRROR.CHECKLIST);
    let checklistItems = await getAllFromStore<ChecklistItem>(STORES.CHECKLIST);
    if (mirrorChecklist !== null) {
      checklistItems = mirrorChecklist;
      await replaceStoreData(STORES.CHECKLIST, mirrorChecklist);
    } else if (
      checklistItems.length === 0 &&
      !localStorage.getItem('dpa_seeded_v1')
    ) {
      await replaceStoreData(STORES.CHECKLIST, INITIAL_CHECKLIST_ITEMS);
      checklistItems = INITIAL_CHECKLIST_ITEMS;
      writeMirror(LS_MIRROR.CHECKLIST, checklistItems);
    }

    const mirrorKit = readMirror<KitItem>(LS_MIRROR.KIT);
    let kitItems = await getAllFromStore<KitItem>(STORES.KIT);
    if (mirrorKit !== null) {
      kitItems = mirrorKit;
      await replaceStoreData(STORES.KIT, mirrorKit);
    } else if (
      kitItems.length === 0 &&
      !localStorage.getItem('dpa_seeded_v1')
    ) {
      await replaceStoreData(STORES.KIT, INITIAL_KIT_ITEMS);
      kitItems = INITIAL_KIT_ITEMS;
      writeMirror(LS_MIRROR.KIT, kitItems);
    }

    const mirrorContacts = readMirror<ContactItem>(LS_MIRROR.CONTACTS);
    let contacts = await getAllFromStore<ContactItem>(STORES.CONTACTS);
    if (mirrorContacts !== null) {
      contacts = mirrorContacts;
      await replaceStoreData(STORES.CONTACTS, mirrorContacts);
    } else if (contacts.length === 0) {
      await replaceStoreData(STORES.CONTACTS, seedContacts);
      contacts = seedContacts;
      writeMirror(LS_MIRROR.CONTACTS, contacts);
    }

    localStorage.setItem('dpa_seeded_v1', 'true');
    return { guides, checklistItems, kitItems, contacts };
  } catch {
    return {
      guides: REVIEWED_GUIDES,
      checklistItems:
        readMirror<ChecklistItem>(LS_MIRROR.CHECKLIST) ?? INITIAL_CHECKLIST_ITEMS,
      kitItems: readMirror<KitItem>(LS_MIRROR.KIT) ?? INITIAL_KIT_ITEMS,
      contacts: readMirror<ContactItem>(LS_MIRROR.CONTACTS) ?? seedContacts,
    };
  }
}

export function syncChecklistMirror(items: ChecklistItem[]): void {
  writeMirror(LS_MIRROR.CHECKLIST, items);
}

export function syncKitMirror(items: KitItem[]): void {
  writeMirror(LS_MIRROR.KIT, items);
}

export function syncContactsMirror(items: ContactItem[]): void {
  writeMirror(LS_MIRROR.CONTACTS, items);
}

export async function saveChecklistItem(item: ChecklistItem): Promise<void> {
  try {
    await putInStore(STORES.CHECKLIST, item);
  } catch {
    // Ignore storage quota errors
  }
}

export async function removeChecklistItem(id: string): Promise<void> {
  try {
    await deleteFromStore(STORES.CHECKLIST, id);
  } catch {
    // Ignore
  }
}

export async function saveKitItem(item: KitItem): Promise<void> {
  try {
    await putInStore(STORES.KIT, item);
  } catch {
    // Ignore
  }
}

export async function removeKitItem(id: string): Promise<void> {
  try {
    await deleteFromStore(STORES.KIT, id);
  } catch {
    // Ignore
  }
}

export async function saveContactItem(item: ContactItem): Promise<void> {
  try {
    await putInStore(STORES.CONTACTS, item);
  } catch {
    // Ignore
  }
}

export async function removeContactItem(id: string): Promise<void> {
  try {
    await deleteFromStore(STORES.CONTACTS, id);
  } catch {
    // Ignore
  }
}

export async function saveGuidesCache(guides: GuideRecord[]): Promise<void> {
  try {
    await replaceStoreData(STORES.GUIDES, guides);
  } catch {
    // Ignore cache write failures
  }
}

export interface SyncTombstones {
  checklist: Array<{ id: string; hazard: string; label: string; guide_id: string; completed: boolean; is_custom: boolean; sort_order: number; updated_at: string }>;
  kit: Array<{ id: string; name: string; quantity: number; expiry: string | null; updated_at: string }>;
  contacts: Array<{ id: string; label: string; phone: string; is_official: false; category: 'personal'; updated_at: string }>;
}

const TOMBSTONES_KEY = 'dpa_sync_tombstones_v1';

export function readSyncTombstones(): SyncTombstones {
  try {
    if (typeof localStorage === 'undefined') {
      return { checklist: [], kit: [], contacts: [] };
    }
    const raw = localStorage.getItem(TOMBSTONES_KEY);
    if (!raw) return { checklist: [], kit: [], contacts: [] };
    const parsed = JSON.parse(raw) as Partial<SyncTombstones>;
    return {
      checklist: Array.isArray(parsed.checklist) ? parsed.checklist : [],
      kit: Array.isArray(parsed.kit) ? parsed.kit : [],
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
    };
  } catch {
    return { checklist: [], kit: [], contacts: [] };
  }
}

export function writeSyncTombstones(tombstones: SyncTombstones): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(TOMBSTONES_KEY, JSON.stringify(tombstones));
  } catch {
    // Ignore storage errors
  }
}

export function clearSyncTombstones(): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(TOMBSTONES_KEY);
  } catch {
    // Ignore
  }
}

export async function replaceSyncedLocalStores(params: {
  checklistItems: ChecklistItem[];
  kitItems: KitItem[];
  contacts: ContactItem[];
}): Promise<void> {
  writeMirror(LS_MIRROR.CHECKLIST, params.checklistItems);
  writeMirror(LS_MIRROR.KIT, params.kitItems);
  writeMirror(LS_MIRROR.CONTACTS, params.contacts);
  try {
    await replaceStoreData(STORES.CHECKLIST, params.checklistItems);
    await replaceStoreData(STORES.KIT, params.kitItems);
    await replaceStoreData(STORES.CONTACTS, params.contacts);
  } catch {
    // Ignore storage errors
  }
}

export async function resetSeedDatabase(): Promise<{
  guides: GuideRecord[];
  checklistItems: ChecklistItem[];
  kitItems: KitItem[];
  contacts: ContactItem[];
}> {
  const seedContacts = [...OFFICIAL_CONTACTS_SEED, ...INITIAL_PERSONAL_CONTACTS];
  clearSyncTombstones();
  writeMirror(LS_MIRROR.CHECKLIST, INITIAL_CHECKLIST_ITEMS);
  writeMirror(LS_MIRROR.KIT, INITIAL_KIT_ITEMS);
  writeMirror(LS_MIRROR.CONTACTS, seedContacts);
  try {
    await replaceStoreData(STORES.GUIDES, REVIEWED_GUIDES);
    await replaceStoreData(STORES.CHECKLIST, INITIAL_CHECKLIST_ITEMS);
    await replaceStoreData(STORES.KIT, INITIAL_KIT_ITEMS);
    await replaceStoreData(STORES.CONTACTS, seedContacts);
    localStorage.setItem('dpa_seeded_v1', 'true');
  } catch {
    // Ignore
  }
  return {
    guides: REVIEWED_GUIDES,
    checklistItems: INITIAL_CHECKLIST_ITEMS,
    kitItems: INITIAL_KIT_ITEMS,
    contacts: seedContacts,
  };
}
