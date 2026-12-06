import { CullStatus, PhotographerConfig, PhotoItem, PhotoSource } from '../types/photo';

export type SessionStatus = 'draft' | 'active' | 'sent';

export interface SavedSessionSummary {
  id: string;
  clientName: string;
  sessionTitle: string;
  sourceType: PhotoSource | 'mixed';
  sourceLink: string;
  maxQuota: number;
  generalNotes: string;
  status: SessionStatus;
  totalPhotos: number;
  selectedCount: number;
  printCount: number;
  pickCount: number;
  createdAtMs: number;
  updatedAtMs: number;
}

interface StoredSessionRecord {
  session: SavedSessionSummary;
  photos: PhotoItem[];
}

const SESSIONS_STORAGE_KEY = 'ronasort_local_sessions_v1';
const STUDIO_PROFILE_STORAGE_KEY = 'ronasort_studio_profile_v1';

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `sesi_${Date.now()}`;
}

function clampStr(raw: string | undefined, max: number): string {
  return (raw || '').trim().slice(0, max);
}

function readSessionsMap(): Record<string, StoredSessionRecord> {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, StoredSessionRecord>;
  } catch {
    return {};
  }
}

function writeSessionsMap(map: Record<string, StoredSessionRecord>): void {
  localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(map));
}

function computeSessionCounters(photos: PhotoItem[]) {
  let printCount = 0;
  let pickCount = 0;
  for (const p of photos) {
    if (p.status === 'print') printCount += 1;
    else if (p.status === 'pick') pickCount += 1;
  }
  return {
    totalPhotos: photos.length,
    printCount,
    pickCount,
    selectedCount: printCount + pickCount,
  };
}

function detectSourceType(photos: PhotoItem[]): PhotoSource | 'mixed' {
  const sources = new Set(photos.map((p) => p.source || 'sample'));
  if (sources.size === 0) return 'sample';
  if (sources.size === 1) return Array.from(sources)[0];
  return 'mixed';
}

export function loadStudioProfile(): Partial<PhotographerConfig> | null {
  try {
    const raw = localStorage.getItem(STUDIO_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Record<string, unknown>;
    return {
      studioName: typeof data.studioName === 'string' ? data.studioName : '',
      photographerName: typeof data.photographerName === 'string' ? data.photographerName : '',
      whatsappNumber: typeof data.whatsappNumber === 'string' ? data.whatsappNumber : '',
      email: typeof data.email === 'string' ? data.email : '',
      maxQuota: typeof data.defaultQuota === 'number' ? data.defaultQuota : 0,
    };
  } catch {
    return null;
  }
}

export function saveStudioProfile(config: PhotographerConfig): void {
  localStorage.setItem(
    STUDIO_PROFILE_STORAGE_KEY,
    JSON.stringify({
      studioName: clampStr(config.studioName, 120),
      photographerName: clampStr(config.photographerName, 120),
      whatsappNumber: clampStr(config.whatsappNumber, 30),
      email: clampStr(config.email, 200),
      defaultQuota: Math.max(0, Math.min(5000, Math.round(config.maxQuota || 0))),
      updatedAtMs: Date.now(),
    })
  );
}

export function listSavedSessions(): SavedSessionSummary[] {
  const map = readSessionsMap();
  return Object.values(map)
    .map((entry) => entry.session)
    .filter((s): s is SavedSessionSummary => Boolean(s && s.id))
    .sort((a, b) => b.updatedAtMs - a.updatedAtMs);
}

export function loadSessionWithPhotos(sessionId: string): {
  session: SavedSessionSummary;
  photos: PhotoItem[];
} | null {
  const map = readSessionsMap();
  const record = map[sessionId];
  if (!record || !record.session) return null;
  return {
    session: record.session,
    photos: Array.isArray(record.photos) ? record.photos : [],
  };
}

export function saveFullSession(
  existingSessionId: string | null,
  config: PhotographerConfig,
  photos: PhotoItem[],
  status: SessionStatus = 'active'
): { sessionId: string; savedPhotos: PhotoItem[] } {
  const map = readSessionsMap();
  const sessionId = existingSessionId
    ? sanitizeId(existingSessionId)
    : `sesi_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  const now = Date.now();
  const prevCreatedAt = map[sessionId]?.session?.createdAtMs || now;
  const counters = computeSessionCounters(photos);

  const savedPhotos: PhotoItem[] = photos.map((p, idx) => ({
    ...p,
    id: p.id || sanitizeId(`${idx + 1}_${p.filename}`),
  }));

  const summary: SavedSessionSummary = {
    id: sessionId,
    clientName: clampStr(config.clientName || 'Klien Baru', 120) || 'Klien Baru',
    sessionTitle: clampStr(config.sessionTitle || 'Sesi Sortir Foto', 160) || 'Sesi Sortir Foto',
    sourceType: detectSourceType(savedPhotos),
    sourceLink: clampStr(config.sourceLink, 600),
    maxQuota: Math.max(0, Math.min(5000, Math.round(config.maxQuota || 0))),
    generalNotes: clampStr(config.generalNotes, 1000),
    status,
    totalPhotos: counters.totalPhotos,
    selectedCount: counters.selectedCount,
    printCount: counters.printCount,
    pickCount: counters.pickCount,
    createdAtMs: prevCreatedAt,
    updatedAtMs: now,
  };

  map[sessionId] = {
    session: summary,
    photos: savedPhotos,
  };
  writeSessionsMap(map);

  return { sessionId, savedPhotos };
}

export function syncPhotoChanges(
  sessionId: string,
  photoId: string,
  patch: { status?: CullStatus; note?: string },
  allPhotos: PhotoItem[]
): void {
  const map = readSessionsMap();
  const existing = map[sessionId];
  if (!existing) return;

  const counters = computeSessionCounters(allPhotos);
  const updatedPhotos = existing.photos.map((p) =>
    p.id === photoId
      ? {
          ...p,
          ...(patch.status !== undefined ? { status: patch.status } : {}),
          ...(patch.note !== undefined ? { note: clampStr(patch.note, 500) } : {}),
        }
      : p
  );

  map[sessionId] = {
    session: {
      ...existing.session,
      ...counters,
      updatedAtMs: Date.now(),
    },
    photos: updatedPhotos,
  };
  writeSessionsMap(map);
}

export function syncBatchPhotoStatuses(
  sessionId: string,
  updates: Array<{ id: string; status: CullStatus }>,
  allPhotos: PhotoItem[]
): void {
  if (updates.length === 0) return;
  const map = readSessionsMap();
  const existing = map[sessionId];
  if (!existing) return;

  const updateMap = new Map(updates.map((u) => [u.id, u.status]));
  const counters = computeSessionCounters(allPhotos);
  const updatedPhotos = existing.photos.map((p) => {
    const nextStatus = updateMap.get(p.id);
    return nextStatus ? { ...p, status: nextStatus } : p;
  });

  map[sessionId] = {
    session: {
      ...existing.session,
      ...counters,
      updatedAtMs: Date.now(),
    },
    photos: updatedPhotos,
  };
  writeSessionsMap(map);
}

export function updateSessionStatus(sessionId: string, status: SessionStatus): void {
  const map = readSessionsMap();
  const existing = map[sessionId];
  if (!existing) return;
  map[sessionId] = {
    ...existing,
    session: {
      ...existing.session,
      status,
      updatedAtMs: Date.now(),
    },
  };
  writeSessionsMap(map);
}

export function updateSessionDetails(sessionId: string, config: PhotographerConfig): void {
  const map = readSessionsMap();
  const existing = map[sessionId];
  if (!existing) return;
  map[sessionId] = {
    ...existing,
    session: {
      ...existing.session,
      clientName: clampStr(config.clientName || 'Klien', 120) || 'Klien',
      sessionTitle: clampStr(config.sessionTitle || 'Sesi Sortir Foto', 160) || 'Sesi Sortir Foto',
      sourceLink: clampStr(config.sourceLink, 600),
      maxQuota: Math.max(0, Math.min(5000, Math.round(config.maxQuota || 0))),
      generalNotes: clampStr(config.generalNotes, 1000),
      updatedAtMs: Date.now(),
    },
  };
  writeSessionsMap(map);
}

export function deleteSession(sessionId: string): void {
  const map = readSessionsMap();
  if (!(sessionId in map)) return;
  delete map[sessionId];
  writeSessionsMap(map);
}

export function exportSessionsBackupJson(): string {
  const map = readSessionsMap();
  return JSON.stringify(
    {
      app: 'RonaSort',
      version: 1,
      exportedAt: new Date().toISOString(),
      sessions: Object.values(map),
    },
    null,
    2
  );
}

export function importSessionsBackupJson(rawText: string): number {
  const parsed = JSON.parse(rawText) as {
    sessions?: StoredSessionRecord[];
  };
  if (!parsed || !Array.isArray(parsed.sessions)) {
    throw new Error('Format file cadangan tidak valid.');
  }
  const map = readSessionsMap();
  let importedCount = 0;

  for (const rec of parsed.sessions) {
    if (!rec || !rec.session || !rec.session.id || !Array.isArray(rec.photos)) continue;
    const safeId = sanitizeId(rec.session.id);
    map[safeId] = {
      session: {
        ...rec.session,
        id: safeId,
      },
      photos: rec.photos.map((p, idx) => ({
        id: sanitizeId(String(p.id || `foto_${idx + 1}`)),
        filename: clampStr(String(p.filename || `foto_${idx + 1}.jpg`), 240),
        url: clampStr(String(p.url || ''), 1000),
        sizeBytes: Number(p.sizeBytes || 0),
        source: (p.source as PhotoSource) || 'sample',
        sourceUrl: typeof p.sourceUrl === 'string' ? clampStr(p.sourceUrl, 1000) : undefined,
        status: (['unreviewed', 'pick', 'print', 'skip'].includes(p.status)
          ? p.status
          : 'unreviewed') as CullStatus,
        note: clampStr(String(p.note || ''), 500),
        isSample: Boolean(p.isSample),
      })),
    };
    importedCount += 1;
  }

  writeSessionsMap(map);
  return importedCount;
}
