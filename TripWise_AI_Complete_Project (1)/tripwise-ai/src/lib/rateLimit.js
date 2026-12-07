// Simple sliding-window rate limiter per IP/visitor for AI endpoints

const buckets = new Map();

export function checkRateLimit(key, maxRequests, windowMs = 60 * 1000) {
  const now = Date.now();
  const timestamps = (buckets.get(key) || []).filter((t) => now - t < windowMs);

  if (timestamps.length >= maxRequests) {
    const oldest = timestamps[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  timestamps.push(now);
  if (buckets.size > 1000) {
    const firstKey = buckets.keys().next().value;
    if (firstKey) buckets.delete(firstKey);
  }
  buckets.set(key, timestamps);
  return { allowed: true, remaining: maxRequests - timestamps.length, retryAfterSec: 0 };
}

export function getClientKey(request, prefix) {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'local-visitor';
  return `${prefix}:${ip}`;
}
