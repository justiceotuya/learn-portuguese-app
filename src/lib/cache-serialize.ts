export function serializeForCache<T>(value: T): T {
  if (value === null || value === undefined) {
    return value;
  }
  if (value instanceof Date) {
    return value.toISOString() as T;
  }
  if (Array.isArray(value)) {
    return value.map(serializeForCache) as T;
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = serializeForCache(v);
    }
    return out as T;
  }
  return value;
}

export function deserializeFromCache<T>(value: T): T {
  if (value === null || value === undefined) {
    return value;
  }
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return new Date(value) as T;
  }
  if (Array.isArray(value)) {
    return value.map(deserializeFromCache) as T;
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = deserializeFromCache(v);
    }
    return out as T;
  }
  return value;
}
