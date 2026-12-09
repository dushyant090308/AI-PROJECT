import { GoogleGenAI, Type } from '@google/genai';
import type { GuideRecord, HazardId, Language } from '../src/types/index.ts';
import { SERVER_GUIDE_CHUNKS, SERVER_GUIDES, type GuideChunk } from './reviewedData.ts';

export const FIXED_FALLBACK_REPLY = "I don't have a reviewed answer. Call 112.";

export type AiMode = 'api' | 'mock';

export interface AskConfigInfo {
  aiMode: AiMode;
  modeLabel: string;
}

export interface AskCitation {
  guideId: string;
  guideTitle: string;
  publisher: string;
  sourceTitle: string;
  sourceUrl: string;
  reviewedOn: string;
}

export interface AskResponsePayload {
  matched: boolean;
  sanitizedQuery: string;
  steps: string[];
  fixedFallback?: string;
  citation?: AskCitation;
  aiMode: AiMode;
  modeLabel: string;
}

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
  'symptom',
  'paracetamol',
  'दवा',
  'गोली',
  'इलाज',
  'निदान',
  'बीमारी',
  'खुराक',
];

const HAZARD_KEYWORDS: Record<HazardId, string[]> = {
  flood: [
    'flood',
    'water',
    'waterlogging',
    'yamuna',
    'monsoon',
    'rain',
    'drown',
    'evacuate',
    'power',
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
    'elevator',
    'lift',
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
    'shade',
    'लू',
    'गर्मी',
    'हीटवेव',
    'धूप',
  ],
};

export function getAskConfig(): AskConfigInfo {
  const configured = (process.env.AI_MODE || 'api').toLowerCase().trim();
  const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
  if (configured === 'mock' || !hasKey) {
    return {
      aiMode: 'mock',
      modeLabel: 'MOCK - not AI',
    };
  }
  return {
    aiMode: 'api',
    modeLabel: 'Gemini API (Reviewed Guides)',
  };
}

/**
 * Strips phone numbers, coordinates, emails, and explicit name introductions
 * before logging or calling an AI model (PRD Section 8).
 */
export function stripPersonalData(input: string): string {
  return input
    .replace(/(?:\+91[\s-]?)?[6-9]\d{9}\b/g, '[redacted-phone]')
    .replace(/\b\d{6,}\b/g, '[redacted-number]')
    .replace(/-?\d{1,2}\.\d{3,},\s*-?\d{1,3}\.\d{3,}/g, '[redacted-location]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/\b(?:my name is|i am|call me|mera naam)\s+[A-Za-z\u0900-\u097F]+/gi, '[redacted-name]')
    .trim();
}

function retrieveBestGuideAndChunks(
  sanitizedQuery: string,
  preferredHazard?: HazardId
): { guide: GuideRecord; chunks: GuideChunk[]; score: number } | null {
  const lower = sanitizedQuery.toLowerCase();
  const tokens = lower
    .split(/[^a-z0-9\u0900-\u097F]+/i)
    .filter((tok) => tok.length >= 3);

  let bestGuide: GuideRecord | null = null;
  let bestScore = 0;

  for (const guide of SERVER_GUIDES) {
    let score = 0;
    for (const kw of HAZARD_KEYWORDS[guide.hazard]) {
      if (lower.includes(kw)) score += 3;
    }

    const guideChunks = SERVER_GUIDE_CHUNKS.filter((c) => c.guideId === guide.id);
    const haystack = guideChunks
      .map((c) => `${c.titleEn} ${c.contentEn} ${c.titleHi} ${c.contentHi}`.toLowerCase())
      .join(' ');

    for (const token of tokens) {
      if (haystack.includes(token)) {
        score += 1;
      }
    }

    if (preferredHazard === guide.hazard && score > 0) {
      score += 1;
    }

    if (score > bestScore) {
      bestScore = score;
      bestGuide = guide;
    }
  }

  // Similarity threshold: require at least one strong hazard/domain match (>= 3)
  if (!bestGuide || bestScore < 3) {
    return null;
  }

  const chunks = SERVER_GUIDE_CHUNKS.filter((c) => c.guideId === bestGuide!.id);
  return { guide: bestGuide, chunks, score: bestScore };
}

function buildMockAnswer(
  sanitizedQuery: string,
  guide: GuideRecord,
  language: Language
): AskResponsePayload {
  const lower = sanitizedQuery.toLowerCase();
  const wantsBefore =
    lower.includes('before') || lower.includes('prepare') || lower.includes('पहले');
  const wantsAfter =
    lower.includes('after') || lower.includes('later') || lower.includes('बाद');

  const pool = wantsBefore
    ? [...guide.steps.before, ...guide.steps.during]
    : wantsAfter
      ? [...guide.steps.after, ...guide.steps.during]
      : [...guide.steps.during, ...guide.steps.before];

  const steps = pool.slice(0, 5).map((item) => item[language]);

  return {
    matched: true,
    sanitizedQuery,
    steps,
    citation: {
      guideId: guide.id,
      guideTitle: guide.title[language],
      publisher: guide.publisher,
      sourceTitle: guide.source_title,
      sourceUrl: guide.source_url,
      reviewedOn: guide.reviewed_on,
    },
    aiMode: 'mock',
    modeLabel: 'MOCK - not AI',
  };
}

let cachedGeminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!cachedGeminiClient) {
    cachedGeminiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedGeminiClient;
}

export async function answerPreparednessQuestion(params: {
  question: string;
  language: Language;
  hazard?: HazardId;
}): Promise<AskResponsePayload> {
  const { aiMode, modeLabel } = getAskConfig();
  const sanitizedQuery = stripPersonalData(params.question).slice(0, 240);
  const lower = sanitizedQuery.toLowerCase();

  if (!lower || lower.length < 3) {
    return {
      matched: false,
      sanitizedQuery,
      steps: [],
      fixedFallback: FIXED_FALLBACK_REPLY,
      aiMode,
      modeLabel,
    };
  }

  // PRD Section 8: Medical diagnosis requests always receive fixed fallback
  if (MEDICAL_KEYWORDS.some((kw) => lower.includes(kw))) {
    return {
      matched: false,
      sanitizedQuery,
      steps: [],
      fixedFallback: FIXED_FALLBACK_REPLY,
      aiMode,
      modeLabel,
    };
  }

  const retrieved = retrieveBestGuideAndChunks(sanitizedQuery, params.hazard);
  if (!retrieved) {
    return {
      matched: false,
      sanitizedQuery,
      steps: [],
      fixedFallback: FIXED_FALLBACK_REPLY,
      aiMode,
      modeLabel,
    };
  }

  if (aiMode === 'mock') {
    return buildMockAnswer(sanitizedQuery, retrieved.guide, params.language);
  }

  // Real Gemini API RAG call strictly grounded on retrieved official chunks
  const ai = getGeminiClient();
  const contextText = retrieved.chunks
    .map(
      (chunk) =>
        `[Guide ID: ${chunk.guideId} | Phase: ${chunk.phase} | Publisher: ${chunk.publisher} | Reviewed: ${chunk.reviewedOn}]\nEN: ${chunk.contentEn}\nHI: ${chunk.contentHi}`
    )
    .join('\n\n');

  const targetLangName = params.language === 'hi' ? 'Hindi (हिन्दी)' : 'English';

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Reviewed Official Context:\n${contextText}\n\nUser Question: ${sanitizedQuery}`,
    config: {
      systemInstruction:
        `You are the Disaster Preparedness Assistant. Answer ONLY using facts from the Reviewed Official Context provided above. ` +
        `Never invent safety steps or medical advice. If the question is outside disaster preparedness or not answered by the provided context, set inScope to false and steps to []. ` +
        `Otherwise set inScope to true, choose guideId "${retrieved.guide.id}", and return 1 to 5 short, calm, plain-language action steps written strictly in ${targetLangName}.`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          inScope: {
            type: Type.BOOLEAN,
            description: 'True only if the reviewed context directly answers the question.',
          },
          guideId: {
            type: Type.STRING,
            description: 'The matching guideId from the context.',
          },
          steps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'At most 5 short simple steps derived strictly from the reviewed context.',
          },
        },
        required: ['inScope', 'guideId', 'steps'],
      },
    },
  });

  const rawText = (response.text ?? '').trim();
  let parsed: { inScope?: boolean; guideId?: string; steps?: unknown } = {};
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      matched: false,
      sanitizedQuery,
      steps: [],
      fixedFallback: FIXED_FALLBACK_REPLY,
      aiMode,
      modeLabel,
    };
  }

  // Output Validation Guard (PRD Section 8 Step 6)
  const validSteps = Array.isArray(parsed.steps)
    ? parsed.steps
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .map((s) => s.trim().slice(0, 240))
        .slice(0, 5)
    : [];

  if (!parsed.inScope || validSteps.length === 0) {
    return {
      matched: false,
      sanitizedQuery,
      steps: [],
      fixedFallback: FIXED_FALLBACK_REPLY,
      aiMode,
      modeLabel,
    };
  }

  const citedGuide =
    SERVER_GUIDES.find((g) => g.id === parsed.guideId) ?? retrieved.guide;

  return {
    matched: true,
    sanitizedQuery,
    steps: validSteps,
    citation: {
      guideId: citedGuide.id,
      guideTitle: citedGuide.title[params.language],
      publisher: citedGuide.publisher,
      sourceTitle: citedGuide.source_title,
      sourceUrl: citedGuide.source_url,
      reviewedOn: citedGuide.reviewed_on,
    },
    aiMode,
    modeLabel,
  };
}
