export type PageId =
  | 'prepare'
  | 'hazard'
  | 'checklist'
  | 'kit'
  | 'contacts'
  | 'sources';

export type HazardId =
  | 'flood'
  | 'earthquake'
  | 'fire'
  | 'landslide'
  | 'cyclone'
  | 'others';

export type Language = 'en' | 'hi';

export type TextScale = 'base' | 'lg' | 'xl';

export type DemoListState = 'normal' | 'loading' | 'error' | 'empty';

export type PrepareTab = 'guide' | 'calm' | 'ask' | 'map';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface GuideSteps {
  before: BilingualText[];
  during: BilingualText[];
  after: BilingualText[];
}

export interface GuideRecord {
  id: string;
  hazard: HazardId;
  title: BilingualText;
  summary: BilingualText;
  steps: GuideSteps;
  panicSteps: BilingualText[];
  publisher: string;
  source_title: string;
  source_url: string;
  reviewed_on: string;
}

export type SyncStatus = 'local' | 'syncing' | 'synced' | 'error' | 'offline';

export interface ChecklistItem {
  id: string;
  user_id: string;
  guide_id: string;
  hazard: HazardId;
  label: string;
  labelHi?: string;
  completed: boolean;
  is_custom: boolean;
  sort_order: number;
  deleted?: boolean;
  updated_at: string;
}

export type KitStatus = 'expired' | 'expiring_soon' | 'ok';

export interface KitItem {
  id: string;
  user_id: string;
  name: string;
  quantity: number;
  expiry: string | null;
  deleted?: boolean;
  updated_at: string;
}

export type ContactCategory =
  | 'national'
  | 'medical'
  | 'fire'
  | 'disaster'
  | 'campus'
  | 'personal';

export interface ContactItem {
  id: string;
  user_id: string;
  label: string;
  labelHi?: string;
  phone: string;
  is_official: boolean;
  category: ContactCategory;
  source?: string;
  reviewed_on?: string;
  deleted?: boolean;
  updated_at: string;
}

export interface SourceMappingRow {
  id: string;
  topic: string;
  topicHi: string;
  publisher: string;
  documentTitle: string;
  documentTitleHi: string;
  url: string;
  reviewedOn: string;
  requiresInternetNote: string;
}

export interface ShelterRecord {
  id: string;
  name: string;
  nameHi: string;
  area: string;
  distanceKm: number;
  capacity: number;
  lat: number;
  lng: number;
  source: string;
  reviewedOn: string;
}

export interface AlertFeedItem {
  id: string;
  scope: 'country' | 'state' | 'district';
  title: BilingualText;
  issuer: string;
  severity: 'advisory' | 'warning';
  issuedAt: string;
  sourceUrl: string;
}

export interface SOSGestureConfig {
  hold2s: boolean;
  tripleS: boolean;
  shake: boolean;
}

export type NotificationSeverity = 'advisory' | 'watch' | 'warning' | 'severe';

export interface DisasterNotification {
  id: string;
  hazard: HazardId;
  severity: NotificationSeverity;
  title: BilingualText;
  location: BilingualText;
  summary: BilingualText;
  details: BilingualText;
  safetyAction: BilingualText;
  source: string;
  sourceUrl?: string;
  occurredAt: string;
  receivedAt: string;
  read: boolean;
  isLiveFeed: boolean;
}

