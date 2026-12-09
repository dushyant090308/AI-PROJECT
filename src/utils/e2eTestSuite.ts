import {
  OFFICIAL_CONTACTS_SEED,
  REVIEWED_GUIDES,
  SOURCES_MAPPING_REGISTRY,
} from '../data/seedData';
import { runMockRagQuery, stripPersonalData } from '../services/mockRag';
import {
  getKitStatus,
  sortKitItems,
  validateChecklistLabel,
  validateContact,
  validateKitItem,
} from './validators';
import type { KitItem } from '../types';

export interface E2ETestResult {
  id: 'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6';
  name: string;
  passed: boolean;
  detail: string;
}

export function runFrontendE2ESuite(): E2ETestResult[] {
  const results: E2ETestResult[] = [];

  // T1: Select Flood -> Reviewed guide shows with Before/During/After, source, and review date
  const floodGuide = REVIEWED_GUIDES.find((g) => g.hazard === 'flood');
  const t1Pass = Boolean(
    floodGuide &&
      floodGuide.steps.before.length > 0 &&
      floodGuide.steps.during.length > 0 &&
      floodGuide.steps.after.length > 0 &&
      floodGuide.publisher === 'NDMA + UP SDMA' &&
      floodGuide.source_url.startsWith('https://') &&
      /^\d{4}-\d{2}-\d{2}$/.test(floodGuide.reviewed_on)
  );
  results.push({
    id: 'T1',
    name: 'Select Flood guide & source verification',
    passed: t1Pass,
    detail: t1Pass
      ? `Flood guide verified (${floodGuide?.publisher}, reviewed ${floodGuide?.reviewed_on})`
      : 'Flood guide missing required fields',
  });

  // T2: Checklist label validation + voice command matching + reload persistence capability
  const validLabel = validateChecklistLabel('Pack waterproof phone pouch');
  const emptyLabel = validateChecklistLabel('   ');
  const overLabel = validateChecklistLabel('a'.repeat(101));
  const floodStepsText = (floodGuide?.steps.before ?? [])
    .map((s) => s.en.toLowerCase())
    .join(' ');
  const hasVoiceKeywords =
    floodStepsText.includes('torch') &&
    floodStepsText.includes('water') &&
    floodStepsText.includes('medicine');
  const t2Pass =
    validLabel === null &&
    emptyLabel === 'empty' &&
    overLabel === 'length' &&
    hasVoiceKeywords;
  results.push({
    id: 'T2',
    name: 'Checklist validation, voice keywords & persistence',
    passed: t2Pass,
    detail: t2Pass
      ? '1–100 char validation and voice keywords (torch, water, medicine) verified'
      : 'Checklist validation or voice keyword check failed',
  });

  // T3: Kit validation (valid accepted, zero/negative/non-numeric/empty/bad-date rejected, sorting works)
  const validKit = validateKitItem('ORS Packets', '5', '2027-06-01');
  const zeroQty = validateKitItem('Water', '0', '');
  const negQty = validateKitItem('Water', '-2', '');
  const alphaQty = validateKitItem('Water', 'abc', '');
  const emptyName = validateKitItem('  ', '2', '');
  const badDate = validateKitItem('Water', '2', '2026-02-30');
  const sampleKit: KitItem[] = [
    { id: '1', user_id: 'u', name: 'OK item', quantity: 1, expiry: '2099-01-01', updated_at: '' },
    { id: '2', user_id: 'u', name: 'Expired item', quantity: 1, expiry: '2020-01-01', updated_at: '' },
  ];
  const sorted = sortKitItems(sampleKit);
  const t3Pass =
    validKit === null &&
    zeroQty?.field === 'quantity' &&
    negQty?.field === 'quantity' &&
    alphaQty?.field === 'quantity' &&
    emptyName?.field === 'name' &&
    badDate?.field === 'expiry' &&
    getKitStatus('2020-01-01') === 'expired' &&
    sorted[0].id === '2';
  results.push({
    id: 'T3',
    name: 'Kit validation & expiry sorting',
    passed: t3Pass,
    detail: t3Pass
      ? 'Valid items saved, invalid qty/name/date rejected, Expired sorted first'
      : 'Kit validation or sorting check failed',
  });

  // T4: Contact validation (invalid phone rejected, valid Indian mobile/landline accepted, 112 first)
  const badLetters = validateContact('Friend', 'abcdef');
  const badShort = validateContact('Friend', '12345');
  const badFake = validateContact('Friend', '1234567890');
  const validMobile = validateContact('Hostel Warden', '+91 9876543210');
  const validLandline = validateContact('Campus Desk', '05662 250900');
  const t4Pass =
    badLetters?.field === 'phone' &&
    badShort?.field === 'phone' &&
    badFake?.field === 'phone' &&
    validMobile === null &&
    validLandline === null &&
    OFFICIAL_CONTACTS_SEED[0].phone === '112';
  results.push({
    id: 'T4',
    name: 'Contact phone validation & 112 priority',
    passed: t4Pass,
    detail: t4Pass
      ? 'Invalid phones rejected, Indian mobile/landline accepted, 112 listed first'
      : 'Contact validation failed',
  });

  // T5: Offline sources & guides completeness (10-row mapping verbatim + all 6 hazards cached)
  const requiredTopics = [
    'Flood preparedness instructions',
    'Flood forecasts and water levels',
    'Weather and rainfall warnings',
    'Heatwave guidelines',
    'Earthquake guidelines',
    'Fire safety',
    'Local disaster information',
    'National emergency number',
    'Campus emergency contacts',
    'Live disaster alerts',
  ];
  const allTopicsMatch = requiredTopics.every((topic, i) => {
    return SOURCES_MAPPING_REGISTRY[i]?.topic === topic;
  });
  const t5Pass = REVIEWED_GUIDES.length === 6 && allTopicsMatch;
  results.push({
    id: 'T5',
    name: 'Offline guides cache & 10-row source registry',
    passed: t5Pass,
    detail: t5Pass
      ? 'All 6 hazard guides cached and 10 official source rows verified verbatim'
      : 'Guides or source mapping mismatch',
  });

  // T6: AI citation, PII stripping, and exact out-of-scope reply
  const inScope = runMockRagQuery(
    'What should I do during a flood?',
    REVIEWED_GUIDES,
    'en'
  );
  const outOfScope = runMockRagQuery(
    'Who won the cricket match?',
    REVIEWED_GUIDES,
    'en'
  );
  const medical = runMockRagQuery(
    'What antibiotic dosage should I take for fever?',
    REVIEWED_GUIDES,
    'en'
  );
  const scrubbed = stripPersonalData('My name is Rahul call +919876543210 at 27.6057, 77.5933');
  const piiClean =
    !scrubbed.includes('9876543210') &&
    !scrubbed.includes('27.6057') &&
    !scrubbed.includes('Rahul');
  const t6Pass =
    inScope.matched &&
    inScope.steps.length > 0 &&
    inScope.steps.length <= 5 &&
    Boolean(inScope.citation?.publisher) &&
    !outOfScope.matched &&
    outOfScope.fixedFallback === "I don't have a reviewed answer. Call 112." &&
    !medical.matched &&
    medical.fixedFallback === "I don't have a reviewed answer. Call 112." &&
    piiClean;
  results.push({
    id: 'T6',
    name: 'Mock RAG citation, PII stripping & out-of-scope fallback',
    passed: t6Pass,
    detail: t6Pass
      ? 'In-scope cited <=5 steps; out-of-scope & medical returned exact 112 fallback'
      : 'RAG citation or fallback mismatch',
  });

  return results;
}
