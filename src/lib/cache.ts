import { redis } from "./redis";
import { serializeForCache, deserializeFromCache } from "./cache-serialize";

const CACHE_PREFIX = "lp:";
const DEFAULT_TTL = 60 * 60;
const VERSION_KEY = `${CACHE_PREFIX}lessons:version`;

const SPEECH_TTL = 60 * 60 * 24 * 7;

const keys = {
  pdfHash: (hash: string) => `${CACHE_PREFIX}pdf:hash:${hash}`,
  speech: (hash: string) => `${CACHE_PREFIX}speech:${hash}`,
  lessonsList: (version: number) => `${CACHE_PREFIX}lessons:list:v${version}`,
  lessonDetail: (id: string, version: number) => `${CACHE_PREFIX}lessons:${id}:v${version}`,
  pdfSources: () => `${CACHE_PREFIX}pdf:sources`,
};

const loadingPromises = new Map<string, Promise<unknown>>();

async function getVersion(): Promise<number> {
  if (!redis) return 0;
  try {
    const v = await redis.get<number>(VERSION_KEY);
    return typeof v === "number" ? v : 0;
  } catch {
    return 0;
  }
}

async function incrementVersion(): Promise<number> {
  if (!redis) return 0;
  try {
    const v = await redis.incr(VERSION_KEY);
    return v;
  } catch {
    return 0;
  }
}

export async function getCached<T>(key: string): Promise<T | null> {
  if (!redis) return null;
  try {
    const raw = await redis.get<unknown>(key);
    if (raw === null || raw === undefined) return null;
    return deserializeFromCache(raw) as T;
  } catch {
    return null;
  }
}

export async function setCache(
  key: string,
  value: unknown,
  ttlSeconds = DEFAULT_TTL
): Promise<void> {
  if (!redis) return;
  try {
    const serialized = serializeForCache(value);
    await redis.set(key, serialized, { ex: ttlSeconds });
  } catch {
    // ignore cache write errors
  }
}

export async function invalidateLessons(): Promise<void> {
  if (!redis) return;
  try {
    await incrementVersion();
  } catch {
    // ignore
  }
}

export async function invalidatePdfSources(): Promise<void> {
  if (!redis) return;
  try {
    await redis.del(keys.pdfSources());
  } catch {
    // ignore
  }
}

export async function getPdfHashCache(
  hash: string
): Promise<{ id: string; lessonCount: number } | null> {
  return getCached(keys.pdfHash(hash));
}

export async function setPdfHashCache(
  hash: string,
  data: { id: string; lessonCount: number }
): Promise<void> {
  await setCache(keys.pdfHash(hash), data, 60 * 60 * 24 * 7);
}

export async function getSpeechCache(hash: string): Promise<string | null> {
  if (!redis) return null;
  try {
    const raw = await redis.get<string>(keys.speech(hash));
    return raw ?? null;
  } catch {
    return null;
  }
}

export async function setSpeechCache(hash: string, base64Wav: string): Promise<void> {
  if (!redis) return;
  try {
    await redis.set(keys.speech(hash), base64Wav, { ex: SPEECH_TTL });
  } catch {
    // ignore
  }
}

export async function getLessonsListCache<T>(fn: () => Promise<T>): Promise<T | null> {
  const version = await getVersion();
  const key = keys.lessonsList(version);
  const cached = await getCached<T>(key);
  if (cached) return cached;

  const loadKey = `lessons:list:${version}`;
  let load = loadingPromises.get(loadKey) as Promise<T> | undefined;
  if (!load) {
    load = fn().then((data) => {
      setCache(key, data).catch(() => {});
      loadingPromises.delete(loadKey);
      return data;
    });
    loadingPromises.set(loadKey, load);
  }
  return load;
}

export async function setLessonsListCache<T>(data: T): Promise<void> {
  const version = await getVersion();
  await setCache(keys.lessonsList(version), data);
}

export async function getLessonDetailCache<T>(id: string, fn?: () => Promise<T | null>): Promise<T | null> {
  const version = await getVersion();
  const key = keys.lessonDetail(id, version);
  const cached = await getCached<T>(key);
  if (cached) return cached;
  if (fn) {
    const data = await fn();
    if (data) await setCache(key, data);
    return data;
  }
  return null;
}

export async function setLessonDetailCache<T>(id: string, data: T): Promise<void> {
  const version = await getVersion();
  await setCache(keys.lessonDetail(id, version), data);
}

export async function getPdfSourcesCache<T>(fn?: () => Promise<T>): Promise<T | null> {
  const cached = await getCached<T>(keys.pdfSources());
  if (cached) return cached;
  if (fn) {
    const data = await fn();
    if (data) await setCache(keys.pdfSources(), data);
    return data;
  }
  return null;
}

export async function setPdfSourcesCache<T>(data: T): Promise<void> {
  await setCache(keys.pdfSources(), data);
}
