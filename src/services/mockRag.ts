import type { GuideRecord, HazardId, Language } from '../types';

export interface MockRagResult {
  matched: boolean;
  sanitizedQuery: string;
  steps: string[];
  fixedFallback?: string;
  citation?: {
    guideTitle: string;
    publisher: string;
    reviewedOn: string;
  };
}

const FIXED_FALLBACK_EN = "I don't have a reviewed answer. Call 112.";

const MEDICAL_KEYWORDS = [
  'diagnose',
  'diagnosis',
  'medicine',
  'tablet',
  'dosage',
  'prescription',
  'antibiotic',
  'infection',
  'chest pain',
  'fracture',
  'blood pressure',
  'diabetes',
  'insulin',
  'दवा',
  'गोली',
  'इलाज',
  'निदान',
  'बीमारी',
];

const HAZARD_KEYWORDS: Record<HazardId, string[]> = {
  flood: [
    'flood',
    'water',
    'waterlogging',
    'yamuna',
    'rain',
    'drown',
    'evacuate',
    'बाढ़',
    'पानी',
    'यमुना',
    'जलभराव',
    'बारिश',
  ],
  earthquake: [
    'earthquake',
    'quake',
    'shake',
    'shaking',
    'tremor',
    'seismic',
    'aftershock',
    'drop',
    'cover',
    'भूकंप',
    'झटका',
    'कंपन',
  ],
  fire: [
    'fire',
    'smoke',
    'burn',
    'flame',
    'extinguisher',
    'short circuit',
    'cylinder',
    'gas leak',
    'आग',
    'धुआं',
    'लपट',
    'गैस',
  ],
  landslide: [
    'landslide',
    'mudslide',
    'slope',
    'hill',
    'mountain',
    'rockfall',
    'भूस्खलन',
    'पहाड़',
    'मलबा',
  ],
  cyclone: [
    'cyclone',
    'storm',
    'wind',
    'windstorm',
    'hurricane',
    'gale',
    'चक्रवात',
    'आंधी',
    'तूफान',
    'तेज हवा',
  ],
  others: [
    'heatwave',
    'heat',
    'sunstroke',
    'hot',
    'ors',
    'summer',
    'लू',
    'गर्मी',
    'हीटवेव',
    'धूप',
  ],
};

/**
 * Strips phone numbers, coordinates, and explicit name introductions
 * before processing queries (PRD Section 8: Do not send personal data).
 */
export function stripPersonalData(input: string): string {
  return input
    .replace(/(?:\+91[\s-]?)?[6-9]\d{9}\b/g, '[redacted-phone]')
    .replace(/\b\d{6,}\b/g, '[redacted-number]')
    .replace(/-?\d{1,2}\.\d{3,},\s*-?\d{1,3}\.\d{3,}/g, '[redacted-location]')
    .replace(/\b(?:my name is|i am|call me)\s+[A-Za-z]+/gi, '[redacted-name]')
    .trim();
}

export function runMockRagQuery(
  rawQuery: string,
  guides: GuideRecord[],
  language: Language
): MockRagResult {
  const sanitizedQuery = stripPersonalData(rawQuery).slice(0, 240);
  const lower = sanitizedQuery.toLowerCase();

  if (!lower || lower.length < 3) {
    return {
      matched: false,
      sanitizedQuery,
      steps: [],
      fixedFallback: FIXED_FALLBACK_EN,
    };
  }

  // Never give a medical diagnosis (PRD Section 8)
  if (MEDICAL_KEYWORDS.some((kw) => lower.includes(kw))) {
    return {
      matched: false,
      sanitizedQuery,
      steps: [],
      fixedFallback: FIXED_FALLBACK_EN,
    };
  }

  let bestHazard: HazardId | null = null;
  let bestScore = 0;

  (Object.keys(HAZARD_KEYWORDS) as HazardId[]).forEach((hazard) => {
    const score = HAZARD_KEYWORDS[hazard].reduce((acc, kw) => {
      return lower.includes(kw) ? acc + 1 : acc;
    }, 0);
    if (score > bestScore) {
      bestScore = score;
      bestHazard = hazard;
    }
  });

  if (!bestHazard || bestScore === 0) {
    return {
      matched: false,
      sanitizedQuery,
      steps: [],
      fixedFallback: FIXED_FALLBACK_EN,
    };
  }

  const matchedGuide = guides.find((g) => g.hazard === bestHazard);
  if (!matchedGuide) {
    return {
      matched: false,
      sanitizedQuery,
      steps: [],
      fixedFallback: FIXED_FALLBACK_EN,
    };
  }

  const wantsBefore =
    lower.includes('before') || lower.includes('prepare') || lower.includes('पहले');
  const wantsAfter =
    lower.includes('after') || lower.includes('later') || lower.includes('बाद');

  const pool = wantsBefore
    ? [...matchedGuide.steps.before, ...matchedGuide.steps.during]
    : wantsAfter
      ? [...matchedGuide.steps.after, ...matchedGuide.steps.during]
      : [...matchedGuide.steps.during, ...matchedGuide.steps.before];

  // At most 5 short steps in the user's language (PRD Section 8)
  const steps = pool.slice(0, 5).map((item) => item[language]);

  return {
    matched: true,
    sanitizedQuery,
    steps,
    citation: {
      guideTitle: matchedGuide.title[language],
      publisher: matchedGuide.publisher,
      reviewedOn: matchedGuide.reviewed_on,
    },
  };
}
