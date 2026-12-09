import { FIREBASE_PROJECT_ID, FIRESTORE_DATABASE_ID } from '../src/lib/firebase-admin.ts';
import type {
  ChecklistItem,
  ContactItem,
  HazardId,
  KitItem,
} from '../src/types/index.ts';
import {
  validateChecklistLabel,
  validateContact,
  validateIndianPhone,
  validateKitItem,
} from '../src/utils/validators.ts';

export type SyncChecklistRecord = ChecklistItem & { deleted?: boolean };
export type SyncKitRecord = KitItem & { deleted?: boolean };
export type SyncContactRecord = ContactItem & { deleted?: boolean };

export interface SyncRequestBody {
  checklistItems?: unknown[];
  kitItems?: unknown[];
  contacts?: unknown[];
}

export interface SyncResponsePayload {
  syncedAt: string;
  checklistItems: SyncChecklistRecord[];
  kitItems: SyncKitRecord[];
  contacts: SyncContactRecord[];
}

const VALID_HAZARDS = new Set<HazardId>([
  'flood',
  'earthquake',
  'fire',
  'landslide',
  'cyclone',
  'others',
]);

const ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

function firestoreBaseUrl(uid: string): string {
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    FIREBASE_PROJECT_ID
  )}/databases/${encodeURIComponent(
    FIRESTORE_DATABASE_ID
  )}/documents/users/${encodeURIComponent(uid)}`;
}

function toFsValue(val: unknown): Record<string, unknown> {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val)
      ? { integerValue: String(val) }
      : { doubleValue: val };
  }
  return { stringValue: String(val) };
}

function fromFsValue(v: Record<string, unknown> | undefined): unknown {
  if (!v) return undefined;
  if ('nullValue' in v) return null;
  if ('booleanValue' in v) return Boolean(v.booleanValue);
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('stringValue' in v) return String(v.stringValue);
  return undefined;
}

function fromFsDoc<T>(doc: { name: string; fields?: Record<string, Record<string, unknown>> }): T | null {
  if (!doc.fields) return null;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(doc.fields)) {
    out[k] = fromFsValue(v);
  }
  return out as T;
}

function toFsFields(obj: Record<string, unknown>): Record<string, unknown> {
  const fields: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      fields[k] = toFsValue(v);
    }
  }
  return fields;
}

async function ensureUserDoc(uid: string, email: string, idToken: string): Promise<void> {
  const url = `${firestoreBaseUrl(uid)}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fields: toFsFields({
        uid,
        email,
        role: 'user',
        updated_at: new Date().toISOString(),
      }),
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Unable to ensure user sync document (${res.status}): ${text}`);
  }
}

async function listCollectionDocs<T>(
  uid: string,
  subcollection: string,
  idToken: string
): Promise<T[]> {
  const url = `${firestoreBaseUrl(uid)}/${subcollection}?pageSize=300`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  if (res.status === 404) return [];
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed reading ${subcollection} (${res.status}): ${text}`);
  }
  const data = (await res.json()) as {
    documents?: Array<{ name: string; fields?: Record<string, Record<string, unknown>> }>;
  };
  return (data.documents ?? [])
    .map((d) => fromFsDoc<T>(d))
    .filter((d): d is T => d !== null);
}

async function upsertCollectionDoc(
  uid: string,
  subcollection: string,
  docId: string,
  payload: Record<string, unknown>,
  idToken: string
): Promise<void> {
  const url = `${firestoreBaseUrl(uid)}/${subcollection}/${encodeURIComponent(docId)}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ fields: toFsFields(payload) }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed saving ${subcollection}/${docId} (${res.status}): ${text}`);
  }
}

export function validateSyncChecklistItem(raw: unknown, uid: string): SyncChecklistRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || !ID_REGEX.test(r.id)) return null;
  if (typeof r.hazard !== 'string' || !VALID_HAZARDS.has(r.hazard as HazardId)) return null;
  if (typeof r.label !== 'string' || validateChecklistLabel(r.label) !== null) return null;
  const updatedAt =
    typeof r.updated_at === 'string' && !Number.isNaN(Date.parse(r.updated_at))
      ? r.updated_at
      : new Date().toISOString();

  return {
    id: r.id,
    user_id: uid,
    guide_id:
      typeof r.guide_id === 'string' && r.guide_id.trim()
        ? r.guide_id.trim().slice(0, 128)
        : `guide-${r.hazard}`,
    hazard: r.hazard as HazardId,
    label: r.label.trim(),
    ...(typeof r.labelHi === 'string' && r.labelHi.trim()
      ? { labelHi: r.labelHi.trim().slice(0, 200) }
      : {}),
    completed: Boolean(r.completed),
    is_custom: Boolean(r.is_custom),
    sort_order: Number.isInteger(r.sort_order) ? Number(r.sort_order) : 1,
    ...(typeof r.deleted === 'boolean' ? { deleted: r.deleted } : {}),
    updated_at: updatedAt,
  };
}

export function validateSyncKitItem(raw: unknown, uid: string): SyncKitRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || !ID_REGEX.test(r.id)) return null;
  const name = typeof r.name === 'string' ? r.name : '';
  const qtyStr =
    typeof r.quantity === 'number' || typeof r.quantity === 'string'
      ? String(r.quantity)
      : '';
  const expiryStr = typeof r.expiry === 'string' ? r.expiry : '';
  if (validateKitItem(name, qtyStr, expiryStr) !== null) return null;

  const updatedAt =
    typeof r.updated_at === 'string' && !Number.isNaN(Date.parse(r.updated_at))
      ? r.updated_at
      : new Date().toISOString();

  return {
    id: r.id,
    user_id: uid,
    name: name.trim(),
    quantity: Number(qtyStr),
    expiry: expiryStr.trim() ? expiryStr.trim() : null,
    ...(typeof r.deleted === 'boolean' ? { deleted: r.deleted } : {}),
    updated_at: updatedAt,
  };
}

export function validateSyncPersonalContact(
  raw: unknown,
  uid: string
): SyncContactRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (Boolean(r.is_official)) return null; // Official contacts are read-only and never user-synced
  if (typeof r.id !== 'string' || !ID_REGEX.test(r.id)) return null;
  const label = typeof r.label === 'string' ? r.label : '';
  const phone = typeof r.phone === 'string' ? r.phone : '';
  if (validateContact(label, phone) !== null) return null;

  const normalizedPhone = validateIndianPhone(phone).normalized;
  const updatedAt =
    typeof r.updated_at === 'string' && !Number.isNaN(Date.parse(r.updated_at))
      ? r.updated_at
      : new Date().toISOString();

  return {
    id: r.id,
    user_id: uid,
    label: label.trim(),
    ...(typeof r.labelHi === 'string' && r.labelHi.trim()
      ? { labelHi: r.labelHi.trim().slice(0, 100) }
      : {}),
    phone: normalizedPhone,
    is_official: false,
    category: 'personal',
    ...(typeof r.deleted === 'boolean' ? { deleted: r.deleted } : {}),
    updated_at: updatedAt,
  };
}

function mergeLastWriteWins<T extends { id: string; updated_at: string }>(
  localItems: T[],
  remoteItems: T[]
): { merged: T[]; toWrite: T[] } {
  const map = new Map<string, T>();
  for (const r of remoteItems) {
    map.set(r.id, r);
  }
  const toWrite: T[] = [];
  for (const l of localItems) {
    const existing = map.get(l.id);
    const localMs = Date.parse(l.updated_at) || 0;
    const remoteMs = existing ? Date.parse(existing.updated_at) || 0 : -1;
    if (!existing || localMs >= remoteMs) {
      map.set(l.id, l);
      toWrite.push(l);
    }
  }
  return { merged: Array.from(map.values()), toWrite };
}

export async function performCloudSync(params: {
  uid: string;
  email: string;
  idToken: string;
  body: SyncRequestBody;
}): Promise<SyncResponsePayload> {
  const { uid, email, idToken, body } = params;

  const rawChecklist = Array.isArray(body.checklistItems) ? body.checklistItems : [];
  const rawKit = Array.isArray(body.kitItems) ? body.kitItems : [];
  const rawContacts = Array.isArray(body.contacts) ? body.contacts : [];

  const validChecklist: SyncChecklistRecord[] = [];
  for (const item of rawChecklist.slice(0, 200)) {
    const valid = validateSyncChecklistItem(item, uid);
    if (!valid) {
      throw new Error('VALIDATION_ERROR: Invalid checklist item payload.');
    }
    validChecklist.push(valid);
  }

  const validKit: SyncKitRecord[] = [];
  for (const item of rawKit.slice(0, 200)) {
    const valid = validateSyncKitItem(item, uid);
    if (!valid) {
      throw new Error('VALIDATION_ERROR: Invalid kit item payload.');
    }
    validKit.push(valid);
  }

  const validContacts: SyncContactRecord[] = [];
  for (const item of rawContacts.slice(0, 200)) {
    // Skip official pre-loaded contacts if sent accidentally
    if (
      item &&
      typeof item === 'object' &&
      (item as Record<string, unknown>).is_official === true
    ) {
      continue;
    }
    const valid = validateSyncPersonalContact(item, uid);
    if (!valid) {
      throw new Error('VALIDATION_ERROR: Invalid contact payload.');
    }
    validContacts.push(valid);
  }

  await ensureUserDoc(uid, email, idToken);

  const [remoteChecklist, remoteKit, remoteContacts] = await Promise.all([
    listCollectionDocs<SyncChecklistRecord>(uid, 'checklist_items', idToken),
    listCollectionDocs<SyncKitRecord>(uid, 'kit_items', idToken),
    listCollectionDocs<SyncContactRecord>(uid, 'contacts', idToken),
  ]);

  const checklistMerge = mergeLastWriteWins(validChecklist, remoteChecklist);
  const kitMerge = mergeLastWriteWins(validKit, remoteKit);
  const contactMerge = mergeLastWriteWins(validContacts, remoteContacts);

  await Promise.all([
    ...checklistMerge.toWrite.map((item) =>
      upsertCollectionDoc(uid, 'checklist_items', item.id, item as unknown as Record<string, unknown>, idToken)
    ),
    ...kitMerge.toWrite.map((item) =>
      upsertCollectionDoc(uid, 'kit_items', item.id, item as unknown as Record<string, unknown>, idToken)
    ),
    ...contactMerge.toWrite.map((item) =>
      upsertCollectionDoc(uid, 'contacts', item.id, item as unknown as Record<string, unknown>, idToken)
    ),
  ]);

  return {
    syncedAt: new Date().toISOString(),
    checklistItems: checklistMerge.merged,
    kitItems: kitMerge.merged,
    contacts: contactMerge.merged,
  };
}
