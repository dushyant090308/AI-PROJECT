import { SERVER_ALERTS } from './reviewedData.ts';
import type {
  DisasterNotification,
  HazardId,
  NotificationSeverity,
} from '../src/types/index.ts';

interface UsgsFeature {
  id: string;
  properties: {
    mag: number | null;
    place: string | null;
    time: number | null;
    url: string | null;
    tsunami?: number;
    title?: string | null;
  };
  geometry?: {
    coordinates?: [number, number, number]; // [lng, lat, depthKm]
  };
}

interface EonetEvent {
  id: string;
  title: string;
  description?: string | null;
  link?: string;
  categories?: Array<{ id: string; title: string }>;
  geometry?: Array<{
    date: string;
    coordinates: number[] | number[][];
  }>;
}

const SAFETY_ACTIONS: Record<HazardId, { en: string; hi: string }> = {
  earthquake: {
    en: 'Drop, Cover your head and neck under a sturdy desk, and Hold On until shaking stops. Avoid lifts and move to open ground via stairs after shaking ends.',
    hi: 'झटकों के दौरान नीचे झुकें, मजबूत मेज़ के नीचे सिर और गर्दन ढकें तथा पकड़ें। लिफ्ट का उपयोग न करें और झटके रुकने पर सीढ़ियों से खुले मैदान में जाएं।',
  },
  flood: {
    en: 'Move immediately to upper floors or higher ground. Keep away from fast-flowing water and submerged electrical poles. Call 112 or 1077 if stranded.',
    hi: 'तुरंत ऊपरी मंजिल या ऊंचे स्थान पर जाएं। बहते पानी और बिजली के खंभों से दूर रहें। फंसने पर 112 या 1077 पर कॉल करें।',
  },
  cyclone: {
    en: 'Stay indoors inside an interior room away from glass windows. Keep emergency water, torch, and charged phone ready, and wait out temporary calms.',
    hi: 'कांच की खिड़कियों से दूर घर के भीतरी कमरे में रहें। पीने का पानी, टॉर्च और चार्ज फोन तैयार रखें तथा अस्थायी शांति में बाहर न निकलें।',
  },
  landslide: {
    en: 'Avoid steep hill roads and unstable slopes during heavy rain. Move sideways out of any debris path toward stable ground and call 112 for help.',
    hi: 'भारी बारिश में पहाड़ी सड़कों और ढलानों से बचें। मलबा खिसकने पर किनारे की सुरक्षित जमीन की ओर हटें और मदद के लिए 112 पर कॉल करें।',
  },
  fire: {
    en: 'Evacuate immediately via stairs, stay low below smoke with a damp cloth over your nose, and call 101 or 112 once in open air.',
    hi: 'तुरंत सीढ़ियों से बाहर निकलें, धुएं के नीचे झुककर चलें व गीले कपड़े से नाक ढकें, और खुले में आकर 101 या 112 पर कॉल करें।',
  },
  others: {
    en: 'Monitor official IMD and NDMA SACHET advisories, stay hydrated and indoors during peak alerts, and keep 112 ready for emergencies.',
    hi: 'आधिकारिक IMD और NDMA सचेत चेतावनियों पर ध्यान दें, चरम मौसम में सुरक्षित अंदर रहें और आपात स्थिति के लिए 112 तैयार रखें।',
  },
};

function isInIndiaRegion(lat: number, lng: number, place = ''): boolean {
  const lower = place.toLowerCase();
  if (lower.includes('india')) return true;
  if (
    lower.includes('afghanistan') ||
    lower.includes('pakistan') ||
    lower.includes('tajikistan') ||
    lower.includes('china') ||
    lower.includes('xizang') ||
    lower.includes('tibet') ||
    lower.includes('myanmar') ||
    lower.includes('bangladesh') ||
    lower.includes('nepal') ||
    lower.includes('bhutan')
  ) {
    return false;
  }
  // Core Indian peninsula + North-East + Andaman bounding box when place lacks country tag
  const inMainland = lat >= 8.0 && lat <= 35.5 && lng >= 68.0 && lng <= 97.4;
  const inIslands = lat >= 6.5 && lat <= 14.2 && lng >= 92.0 && lng <= 94.5;
  return inMainland || inIslands;
}

function mapMagnitudeSeverity(mag: number): NotificationSeverity {
  if (mag >= 5.5) return 'severe';
  if (mag >= 4.5) return 'warning';
  if (mag >= 3.5) return 'watch';
  return 'advisory';
}

function mapEonetCategoryToHazard(catId: string, title: string): HazardId {
  const lower = `${catId} ${title}`.toLowerCase();
  if (lower.includes('storm') || lower.includes('cyclone') || lower.includes('typhoon')) {
    return 'cyclone';
  }
  if (lower.includes('flood')) return 'flood';
  if (lower.includes('landslide') || lower.includes('mudslide')) return 'landslide';
  if (lower.includes('fire')) return 'fire';
  if (lower.includes('earthquake') || lower.includes('seismic')) return 'earthquake';
  return 'others';
}

function extractEonetCoords(event: EonetEvent): [number, number] | null {
  const latest = event.geometry?.[event.geometry.length - 1];
  if (!latest || !Array.isArray(latest.coordinates)) return null;
  const coords = latest.coordinates;
  if (typeof coords[0] === 'number' && typeof coords[1] === 'number') {
    return [coords[0], coords[1]]; // [lng, lat]
  }
  if (Array.isArray(coords[0]) && typeof coords[0][0] === 'number') {
    return [coords[0][0], coords[0][1]];
  }
  return null;
}

async function fetchUsgsIndiaQuakes(): Promise<DisasterNotification[]> {
  const url =
    'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minlatitude=6&maxlatitude=36&minlongitude=68&maxlongitude=97.5&minmagnitude=2.5&limit=30';
  const res = await fetch(url, { signal: AbortSignal.timeout(3500) });
  if (!res.ok) return [];
  const data = (await res.json()) as { features?: UsgsFeature[] };
  const features = Array.isArray(data.features) ? data.features : [];
  const nowIso = new Date().toISOString();

  const items: DisasterNotification[] = [];
  for (const f of features) {
    const mag = typeof f.properties?.mag === 'number' ? f.properties.mag : 0;
    const place = f.properties?.place?.trim() || 'India Region';
    const coords = f.geometry?.coordinates;
    const lng = coords?.[0] ?? 78;
    const lat = coords?.[1] ?? 22;
    const depth = typeof coords?.[2] === 'number' ? Math.round(coords[2] * 10) / 10 : null;

    if (!isInIndiaRegion(lat, lng, place)) continue;

    const severity = mapMagnitudeSeverity(mag);
    const magText = mag.toFixed(1);
    const occurredAt = f.properties?.time
      ? new Date(f.properties.time).toISOString()
      : nowIso;
    const depthText = depth !== null ? `${depth} km` : 'shallow depth';

    items.push({
      id: `usgs-${f.id}`,
      hazard: 'earthquake',
      severity,
      title: {
        en: `M ${magText} Earthquake Reported Near ${place}`,
        hi: `${place} के पास ${magText} तीव्रता का भूकंप दर्ज`,
      },
      location: {
        en: place,
        hi: place,
      },
      summary: {
        en: `A magnitude ${magText} earthquake occurred near ${place} at ${depthText} depth.`,
        hi: `${place} के पास ${depthText} की गहराई पर ${magText} तीव्रता का भूकंप दर्ज किया गया।`,
      },
      details: {
        en: `Seismic stations recorded a magnitude ${magText} earthquake near ${place} (coordinates ${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E) at a depth of ${depthText}. Check surrounding walls for cracks and stay alert for light aftershocks.`,
        hi: `भूकंप केंद्र ने ${place} के पास (${lat.toFixed(2)}°N, ${lng.toFixed(2)}°E) ${depthText} की गहराई पर ${magText} तीव्रता का भूकंप दर्ज किया। आसपास की इमारतों में दरारों की जांच करें और हल्के झटकों के प्रति सतर्क रहें।`,
      },
      safetyAction: SAFETY_ACTIONS.earthquake,
      source: 'USGS Seismic Network',
      sourceUrl: f.properties?.url ?? 'https://earthquake.usgs.gov/',
      occurredAt,
      receivedAt: nowIso,
      read: false,
      isLiveFeed: true,
    });

    if (items.length >= 6) break;
  }

  return items;
}

async function fetchEonetIndiaEvents(): Promise<DisasterNotification[]> {
  const url = 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=60';
  const res = await fetch(url, { signal: AbortSignal.timeout(3500) });
  if (!res.ok) return [];
  const data = (await res.json()) as { events?: EonetEvent[] };
  const events = Array.isArray(data.events) ? data.events : [];
  const nowIso = new Date().toISOString();

  const items: DisasterNotification[] = [];
  for (const ev of events) {
    const coords = extractEonetCoords(ev);
    const titleLower = ev.title.toLowerCase();
    const mentionsIndiaNeighborhood =
      titleLower.includes('india') ||
      titleLower.includes('bay of bengal') ||
      titleLower.includes('arabian sea') ||
      titleLower.includes('cyclone 0');

    const inBounds = coords
      ? coords[1] >= 5 && coords[1] <= 37 && coords[0] >= 65 && coords[0] <= 98
      : false;

    if (!inBounds && !mentionsIndiaNeighborhood) continue;

    const categoryId = ev.categories?.[0]?.id ?? '';
    const hazard = mapEonetCategoryToHazard(categoryId, ev.title);
    const latestDate =
      ev.geometry?.[ev.geometry.length - 1]?.date ?? nowIso;
    const coordStr = coords
      ? `${coords[1].toFixed(2)}°N, ${coords[0].toFixed(2)}°E`
      : 'Indian Ocean / Mainland India';

    items.push({
      id: `eonet-${ev.id}`,
      hazard,
      severity: hazard === 'cyclone' || hazard === 'flood' ? 'warning' : 'watch',
      title: {
        en: `Active Weather & Hazard Track: ${ev.title}`,
        hi: `सक्रिय आपदा निगरानी: ${ev.title}`,
      },
      location: {
        en: coordStr,
        hi: coordStr,
      },
      summary: {
        en: `${ev.title} is currently being tracked in the India region (${coordStr}).`,
        hi: `भारत क्षेत्र (${coordStr}) में ${ev.title} की सक्रिय निगरानी की जा रही है।`,
      },
      details: {
        en: `Satellite observations currently track "${ev.title}" around ${coordStr}. Residents and coastal or river-basin districts nearby should follow IMD and NDMA SACHET updates closely.`,
        hi: `उपग्रह निगरानी के अनुसार "${ev.title}" वर्तमान में ${coordStr} के आसपास सक्रिय है। आसपास के जिलों के निवासियों को IMD और NDMA सचेत सूचनाओं का पालन करना चाहिए।`,
      },
      safetyAction: SAFETY_ACTIONS[hazard],
      source: 'NASA EONET + IMD Watch',
      sourceUrl: ev.link ?? 'https://mausam.imd.gov.in/',
      occurredAt: latestDate,
      receivedAt: nowIso,
      read: false,
      isLiveFeed: true,
    });

    if (items.length >= 4) break;
  }

  return items;
}

function buildOfficialIndiaBulletins(): DisasterNotification[] {
  const now = Date.now();
  const cwc = SERVER_ALERTS.find((a) => a.id === 'al-cwc-yamuna');
  const sachet = SERVER_ALERTS.find((a) => a.id === 'al-sachet-in');
  const imd = SERVER_ALERTS.find((a) => a.id === 'al-imd-in');

  return [
    {
      id: 'india-yamuna-cwc-bulletin',
      hazard: 'flood',
      severity: 'warning',
      title: {
        en: 'Yamuna Basin Water-Level Monitoring — Mathura & Agra Sector',
        hi: 'यमुना बेसिन जल-स्तर निगरानी — मथुरा और आगरा क्षेत्र',
      },
      location: {
        en: 'Mathura, Uttar Pradesh (Yamuna Floodplain)',
        hi: 'मथुरा, उत्तर प्रदेश (यमुना बाढ़ क्षेत्र)',
      },
      summary: {
        en: 'CWC and UP SDMA continue river-level monitoring across Yamuna ghats and low-lying Vrindavan–Mathura sectors.',
        hi: 'CWC और यूपी एसडीएमए द्वारा मथुरा-वृंदावन के निचले इलाकों व यमुना घाटों पर जल स्तर की निगरानी जारी है।',
      },
      details: {
        en: 'Official flood monitoring remains active for low-lying villages, Yamuna ghats, and Prayag Ghat station in Mathura District. Keep emergency kits waterproofed and verify local Mathura 1077 control-room advisories during heavy upstream rainfall.',
        hi: 'मथुरा जिले के निचले गांवों, यमुना घाटों और प्रयाग घाट स्टेशन के लिए आधिकारिक निगरानी सक्रिय है। भारी बारिश के दौरान आपात किट सुरक्षित रखें और जिला नियंत्रण कक्ष (1077) के निर्देशों का पालन करें।',
      },
      safetyAction: SAFETY_ACTIONS.flood,
      source: cwc?.issuer ?? 'CWC + UP SDMA',
      sourceUrl: cwc?.sourceUrl ?? 'https://ffs.india-water.gov.in/',
      occurredAt: new Date(now - 2 * 3600_000).toISOString(),
      receivedAt: new Date(now - 2 * 3600_000).toISOString(),
      read: false,
      isLiveFeed: false,
    },
    {
      id: 'india-ndma-sachet-national',
      hazard: 'others',
      severity: 'advisory',
      title: {
        en: 'NDMA SACHET All-India CAP Alert Channel Active',
        hi: 'NDMA सचेत अखिल भारतीय CAP चेतावनी चैनल सक्रिय',
      },
      location: {
        en: 'All India (State & District Advisories)',
        hi: 'संपूर्ण भारत (राज्य एवं जिला सलाह)',
      },
      summary: {
        en: 'Geo-targeted state advisories for Himalayan landslides, coastal winds, and monsoon drainage are active across India.',
        hi: 'हिमालयी भूस्खलन, तटीय हवाओं और मानसून जलभराव के लिए राज्य-स्तरीय सचेत सलाह सक्रिय है।',
      },
      details: {
        en: 'NDMA CAP-SACHET aggregates district warnings from IMD, CWC, and State Disaster Management Authorities (SDMA) across India, including Uttarakhand, Assam, Odisha, Kerala, Gujarat, and Uttar Pradesh.',
        hi: 'NDMA CAP-SACHET पूरे भारत (उत्तराखंड, असम, ओडिशा, केरल, गुजरात और उत्तर प्रदेश सहित) के लिए IMD, CWC और राज्य आपदा प्राधिकरणों की चेतावनियां जारी करता है।',
      },
      safetyAction: SAFETY_ACTIONS.others,
      source: sachet?.issuer ?? 'NDMA SACHET',
      sourceUrl: sachet?.sourceUrl ?? 'https://sachet.ndma.gov.in/',
      occurredAt: new Date(now - 6 * 3600_000).toISOString(),
      receivedAt: new Date(now - 6 * 3600_000).toISOString(),
      read: true,
      isLiveFeed: false,
    },
    {
      id: 'india-imd-severe-weather',
      hazard: 'cyclone',
      severity: 'advisory',
      title: {
        en: 'IMD Coastal & Severe Weather Watch Across Indian Basins',
        hi: 'IMD तटीय एवं गंभीर मौसम निगरानी (भारत)',
      },
      location: {
        en: 'Odisha, Gujarat, Kerala & North-East India',
        hi: 'ओडिशा, गुजरात, केरल और पूर्वोत्तर भारत',
      },
      summary: {
        en: 'Check district nowcasts before coastal travel, hill driving, or outdoor campus schedules.',
        hi: 'तटीय यात्रा, पहाड़ी मार्ग या खुले कार्यक्रम से पहले अपने जिले का IMD नाउकास्ट अवश्य जांचें।',
      },
      details: {
        en: 'India Meteorological Department (IMD) issues 3-hourly district nowcasts covering heavy rainfall, squally coastal winds, thunderstorms, and heat alerts.',
        hi: 'भारत मौसम विज्ञान विभाग (IMD) भारी वर्षा, तटीय तेज़ हवाओं, गरज-चमक और लू के लिए हर 3 घंटे में जिला-वार नाउकास्ट जारी करता है।',
      },
      safetyAction: SAFETY_ACTIONS.cyclone,
      source: imd?.issuer ?? 'IMD',
      sourceUrl: imd?.sourceUrl ?? 'https://mausam.imd.gov.in/',
      occurredAt: new Date(now - 12 * 3600_000).toISOString(),
      receivedAt: new Date(now - 12 * 3600_000).toISOString(),
      read: true,
      isLiveFeed: false,
    },
  ];
}

export async function fetchLiveIndiaDisasters(): Promise<{
  fetchedAt: string;
  items: DisasterNotification[];
}> {
  const [usgsRes, eonetRes] = await Promise.allSettled([
    fetchUsgsIndiaQuakes(),
    fetchEonetIndiaEvents(),
  ]);

  const liveUsgs = usgsRes.status === 'fulfilled' ? usgsRes.value : [];
  const liveEonet = eonetRes.status === 'fulfilled' ? eonetRes.value : [];
  const bulletins = buildOfficialIndiaBulletins();

  const merged = [...liveEonet, ...liveUsgs, ...bulletins];
  const dedupedMap = new Map<string, DisasterNotification>();
  for (const item of merged) {
    if (!dedupedMap.has(item.id)) {
      dedupedMap.set(item.id, item);
    }
  }

  const items = Array.from(dedupedMap.values()).sort(
    (a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
  );

  return {
    fetchedAt: new Date().toISOString(),
    items,
  };
}
