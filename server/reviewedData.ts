import {
  MATHURA_SHELTERS,
  OFFICIAL_ALERT_LINKS,
  OFFICIAL_CONTACTS_SEED,
  REVIEWED_GUIDES,
  SOURCES_MAPPING_REGISTRY,
} from '../src/data/seedData.ts';
import type { GuideRecord, HazardId } from '../src/types/index.ts';

export interface GuideChunk {
  id: string;
  guideId: string;
  hazard: HazardId;
  phase: 'before' | 'during' | 'after' | 'summary';
  titleEn: string;
  titleHi: string;
  contentEn: string;
  contentHi: string;
  publisher: string;
  sourceTitle: string;
  sourceUrl: string;
  reviewedOn: string;
}

// Enforce PRD AC-S3 at module load: no guide without source_url & reviewed_on can be published.
for (const guide of REVIEWED_GUIDES) {
  if (!guide.source_url || !guide.reviewed_on) {
    throw new Error(
      `Invalid guide ${guide.id}: source_url and reviewed_on are required (AC-S3)`
    );
  }
}

export const SERVER_GUIDES: GuideRecord[] = REVIEWED_GUIDES;
export const SERVER_SOURCES = SOURCES_MAPPING_REGISTRY;
export const SERVER_OFFICIAL_CONTACTS = OFFICIAL_CONTACTS_SEED;
export const SERVER_SHELTERS = MATHURA_SHELTERS;
export const SERVER_ALERTS = OFFICIAL_ALERT_LINKS;

export const SERVER_GUIDE_CHUNKS: GuideChunk[] = SERVER_GUIDES.flatMap((guide) => {
  const chunks: GuideChunk[] = [
    {
      id: `${guide.id}-summary`,
      guideId: guide.id,
      hazard: guide.hazard,
      phase: 'summary',
      titleEn: guide.title.en,
      titleHi: guide.title.hi,
      contentEn: `${guide.title.en}. ${guide.summary.en}`,
      contentHi: `${guide.title.hi}. ${guide.summary.hi}`,
      publisher: guide.publisher,
      sourceTitle: guide.source_title,
      sourceUrl: guide.source_url,
      reviewedOn: guide.reviewed_on,
    },
  ];

  (['before', 'during', 'after'] as const).forEach((phase) => {
    const items = guide.steps[phase];
    if (items.length > 0) {
      chunks.push({
        id: `${guide.id}-${phase}`,
        guideId: guide.id,
        hazard: guide.hazard,
        phase,
        titleEn: guide.title.en,
        titleHi: guide.title.hi,
        contentEn: items.map((s) => s.en).join(' '),
        contentHi: items.map((s) => s.hi).join(' '),
        publisher: guide.publisher,
        sourceTitle: guide.source_title,
        sourceUrl: guide.source_url,
        reviewedOn: guide.reviewed_on,
      });
    }
  });

  return chunks;
});
