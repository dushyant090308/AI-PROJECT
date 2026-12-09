import type { KitItem, KitStatus } from '../types';

export function validateChecklistLabel(raw: string): 'empty' | 'length' | null {
  const trimmed = raw.trim();
  if (!trimmed) return 'empty';
  if (trimmed.length < 1 || trimmed.length > 100) return 'length';
  return null;
}

export function validateKitItem(
  name: string,
  quantityRaw: string,
  expiryRaw: string
): { field: 'name' | 'quantity' | 'expiry'; code: string } | null {
  const trimmedName = name.trim();
  if (trimmedName.length < 1 || trimmedName.length > 60) {
    return { field: 'name', code: 'validationName' };
  }

  const trimmedQty = quantityRaw.trim();
  if (!/^\d+$/.test(trimmedQty)) {
    return { field: 'quantity', code: 'validationQty' };
  }
  const qty = Number(trimmedQty);
  if (!Number.isInteger(qty) || qty < 1 || qty > 999) {
    return { field: 'quantity', code: 'validationQty' };
  }

  const trimmedExpiry = expiryRaw.trim();
  if (trimmedExpiry !== '') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmedExpiry)) {
      return { field: 'expiry', code: 'validationDate' };
    }
    const parsed = new Date(`${trimmedExpiry}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
      return { field: 'expiry', code: 'validationDate' };
    }
    const [y, m, d] = trimmedExpiry.split('-').map(Number);
    if (
      parsed.getFullYear() !== y ||
      parsed.getMonth() + 1 !== m ||
      parsed.getDate() !== d
    ) {
      return { field: 'expiry', code: 'validationDate' };
    }
  }

  return null;
}

export function getKitStatus(expiry: string | null): KitStatus {
  if (!expiry) return 'ok';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exp = new Date(`${expiry}T00:00:00`);
  if (Number.isNaN(exp.getTime())) return 'ok';

  const diffDays = Math.ceil(
    (exp.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays < 0) return 'expired';
  if (diffDays <= 30) return 'expiring_soon';
  return 'ok';
}

export function sortKitItems(items: KitItem[]): KitItem[] {
  const rank: Record<KitStatus, number> = {
    expired: 0,
    expiring_soon: 1,
    ok: 2,
  };
  return [...items].sort((a, b) => {
    const sa = getKitStatus(a.expiry);
    const sb = getKitStatus(b.expiry);
    if (rank[sa] !== rank[sb]) return rank[sa] - rank[sb];
    if (a.expiry && b.expiry) return a.expiry.localeCompare(b.expiry);
    if (a.expiry) return -1;
    if (b.expiry) return 1;
    return a.name.localeCompare(b.name);
  });
}

export function validateIndianPhone(raw: string): {
  valid: boolean;
  normalized: string;
} {
  const cleaned = raw.replace(/[\s()-]/g, '');
  if (!cleaned) return { valid: false, normalized: '' };

  // Indian mobile: optional +91, 91, or 0, followed by 10 digits starting 6-9
  const mobileMatch = cleaned.match(/^(?:\+91|91|0)?([6-9]\d{9})$/);
  if (mobileMatch) {
    return { valid: true, normalized: `+91${mobileMatch[1]}` };
  }

  // Indian landline with STD code: must start with 0 or +91/91, followed by STD area code (1-5...) and local number (total 10-11 digits after prefix)
  const landlineMatch = cleaned.match(/^(?:\+91|91|0)([1-5]\d{9,10})$/);
  if (landlineMatch && !cleaned.startsWith('00')) {
    return { valid: true, normalized: `+91${landlineMatch[1]}` };
  }

  return { valid: false, normalized: cleaned };
}

export function validateContact(
  label: string,
  phone: string
): { field: 'label' | 'phone'; code: string; normalizedPhone?: string } | null {
  const trimmedLabel = label.trim();
  if (trimmedLabel.length < 1 || trimmedLabel.length > 50) {
    return { field: 'label', code: 'validationLabel' };
  }
  const phoneCheck = validateIndianPhone(phone);
  if (!phoneCheck.valid) {
    return { field: 'phone', code: 'validationPhone' };
  }
  return null;
}
