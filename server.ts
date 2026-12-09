import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import type { HazardId, Language } from './src/types/index.ts';
import { performCloudSync } from './server/firestoreSync.ts';
import { answerPreparednessQuestion, getAskConfig } from './server/rag.ts';
import {
  SERVER_ALERTS,
  SERVER_GUIDES,
  SERVER_OFFICIAL_CONTACTS,
  SERVER_SHELTERS,
  SERVER_SOURCES,
} from './server/reviewedData.ts';
import { fetchLiveIndiaDisasters } from './server/indiaDisasters.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;

const VALID_HAZARDS = new Set<HazardId>([
  'flood',
  'earthquake',
  'fire',
  'landslide',
  'cyclone',
  'others',
]);

// In-memory sliding window rate limiter
function createRateLimiter(windowMs: number, maxRequests: number) {
  const hits = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction) => {
    const key = `${req.ip || 'local'}:${req.path}`;
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((ts) => now - ts < windowMs);
    if (recent.length >= maxRequests) {
      res.status(429).json({
        error: 'Too many requests. Please wait a moment before retrying.',
      });
      return;
    }
    recent.push(now);
    hits.set(key, recent);
    next();
  };
}

function isOriginAllowed(origin: string): boolean {
  if (!origin) return true;
  if (
    origin.startsWith('http://localhost:') ||
    origin.startsWith('https://localhost:') ||
    origin.startsWith('http://127.0.0.1:')
  ) {
    return true;
  }
  const appUrl = process.env.APP_URL;
  if (appUrl && origin === appUrl.replace(/\/$/, '')) {
    return true;
  }
  try {
    const parsed = new URL(origin);
    if (parsed.hostname.endsWith('.run.app')) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  // Security headers + CORS allow-list (PRD Section 7)
  app.use('/api', (req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

    const origin = req.headers.origin;
    if (origin) {
      if (!isOriginAllowed(origin)) {
        res.status(403).json({ error: 'Origin not allowed by CORS policy' });
        return;
      }
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // General API rate limit + tighter limit for /api/ask (PRD Section 7)
  const generalLimiter = createRateLimiter(60_000, 120);
  const askLimiter = createRateLimiter(60_000, 20);
  app.use('/api', generalLimiter);

  app.get('/api/health', (_req, res) => {
    const askConfig = getAskConfig();
    res.json({
      status: 'ok',
      region: 'Mathura, Uttar Pradesh',
      aiMode: askConfig.aiMode,
      modeLabel: askConfig.modeLabel,
      guidesCount: SERVER_GUIDES.length,
      sourcesCount: SERVER_SOURCES.length,
    });
  });

  // Reviewed Guides (public, read-only)
  app.get('/api/guides', (req, res) => {
    const hazard = typeof req.query.hazard === 'string' ? req.query.hazard : undefined;
    if (hazard && VALID_HAZARDS.has(hazard as HazardId)) {
      res.json({ guides: SERVER_GUIDES.filter((g) => g.hazard === hazard) });
      return;
    }
    res.json({ guides: SERVER_GUIDES });
  });

  app.get('/api/guides/:id', (req, res) => {
    const { id } = req.params;
    const guide = SERVER_GUIDES.find((g) => g.id === id || g.hazard === id);
    if (!guide) {
      res.status(404).json({ error: 'Reviewed guide not found' });
      return;
    }
    res.json({ guide });
  });

  // Reviewed Sources + Official Contacts Directory (public, read-only)
  app.get('/api/sources', (_req, res) => {
    res.json({
      sources: SERVER_SOURCES,
      officialContacts: SERVER_OFFICIAL_CONTACTS,
    });
  });

  // Alerts & Mathura Shelters (PRD Extra E1)
  app.get('/api/alerts', (req, res) => {
    const scope = typeof req.query.scope === 'string' ? req.query.scope : 'country';
    const alerts =
      scope === 'district'
        ? SERVER_ALERTS.filter((a) => a.scope === 'district')
        : scope === 'state'
          ? SERVER_ALERTS.filter((a) => a.scope === 'state' || a.scope === 'district')
          : SERVER_ALERTS;
    res.json({ alerts });
  });

  app.get('/api/shelters', (_req, res) => {
    res.json({
      shelters: SERVER_SHELTERS,
      reviewedOn: '2026-01-16',
    });
  });

  app.get('/api/disasters/live', async (_req, res) => {
    try {
      const payload = await fetchLiveIndiaDisasters();
      res.json(payload);
    } catch (error) {
      console.error(
        'Live India disaster feed error:',
        error instanceof Error ? error.message : error
      );
      res.status(502).json({
        error: 'Unable to reach live India disaster feeds right now.',
      });
    }
  });

  // Ask AI Config & RAG Q&A (PRD Section 8)
  app.get('/api/ask/config', (_req, res) => {
    res.json(getAskConfig());
  });

  app.post('/api/ask', askLimiter, async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const question = typeof body?.question === 'string' ? body.question.trim() : '';
    const language: Language = body?.language === 'hi' ? 'hi' : 'en';
    const hazardRaw = typeof body?.hazard === 'string' ? body.hazard : undefined;
    const hazard =
      hazardRaw && VALID_HAZARDS.has(hazardRaw as HazardId)
        ? (hazardRaw as HazardId)
        : undefined;

    if (!question || question.length > 240) {
      res.status(400).json({
        error: 'Question must be between 1 and 240 characters.',
      });
      return;
    }

    try {
      const result = await answerPreparednessQuestion({
        question,
        language,
        hazard,
      });
      res.json(result);
    } catch (error) {
      console.error('RAG Ask endpoint failed:', error instanceof Error ? error.message : error);
      res.status(502).json({
        error: 'Unable to reach the reviewed AI service right now. Please retry.',
      });
    }
  });

  // Authenticated Cross-Device Sync (PRD Section 5 & 7)
  app.post('/api/sync', requireAuth, async (req: AuthRequest, res) => {
    const uid = req.user?.uid;
    const email = req.user?.email || '';
    const idToken = req.idToken;

    if (!uid || !idToken) {
      res.status(401).json({ error: 'Unauthorized: Missing user session' });
      return;
    }

    try {
      const synced = await performCloudSync({
        uid,
        email,
        idToken,
        body: req.body ?? {},
      });
      res.json(synced);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Sync failed';
      if (message.startsWith('VALIDATION_ERROR:')) {
        res.status(400).json({ error: message.replace('VALIDATION_ERROR:', '').trim() });
        return;
      }
      console.error('Cloud sync failed:', message);
      res.status(502).json({ error: 'Cloud sync failed. Local IndexedDB records remain safe.' });
    }
  });

  // Optional Phase 3 SMS / Voice Gateway Alerts — disabled by default (PRD Section 4.5 N7)
  app.post('/api/alerts/send', requireAuth, (_req, res) => {
    if (process.env.ENABLE_ALERT_GATEWAY !== 'true') {
      res.status(503).json({
        error: 'Automated gateway alerts are disabled by default policy.',
      });
      return;
    }
    res.status(501).json({
      error: 'No external SMS/voice gateway provider is configured.',
    });
  });

  const distDir = path.resolve(__dirname, 'dist');
  const hasDistBuild = fs.existsSync(path.join(distDir, 'index.html'));
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    (hasDistBuild && process.env.NODE_ENV !== 'development');

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Disaster Preparedness Assistant server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Express server:', err);
  process.exit(1);
});
