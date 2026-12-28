// Simple in-memory cache with automatic expiration (TTL = Time To Live).
// Storing recent API responses for 60-120 seconds protects your free AirLabs quota
// and makes repeat searches feel instant.

const store = new Map();

export function getCached(key) {
  const entry = store.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }

  return entry.value;
}

export function setCached(key, value, ttlSeconds = 90) {
  const safeTtl = Number.isFinite(ttlSeconds) && ttlSeconds > 0 ? ttlSeconds : 90;
  store.set(key, {
    value,
    expiresAt: Date.now() + safeTtl * 1000,
  });
}
