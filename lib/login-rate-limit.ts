const WINDOW_MS = 15 * 60 * 1000;
const EMAIL_FAILURE_LIMIT = 5;
const ADDRESS_FAILURE_LIMIT = 20;

type Bucket = { failures: number; resetAt: number };

const buckets = new Map<string, Bucket>();

function prune(now: number) {
  if (buckets.size < 500) return;
  const expired: string[] = [];
  buckets.forEach((bucket, key) => {
    if (bucket.resetAt <= now) expired.push(key);
  });
  expired.forEach((key) => buckets.delete(key));
}

function bucketFor(key: string, now: number) {
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    const created = { failures: 0, resetAt: now + WINDOW_MS };
    buckets.set(key, created);
    return created;
  }
  return current;
}

export function clientAddress(request: Request) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded.split(",").map((part) => part.trim()).filter(Boolean);
    return parts[parts.length - 1] || "unknown";
  }
  return "unknown";
}

export function loginAttemptKeys(address: string, email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  return {
    addressKey: `address:${address}`,
    emailKey: `email:${address}:${normalizedEmail}`,
  };
}

export function loginRetryAfter(key: string, limit: number) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now || bucket.failures < limit) return 0;
  return Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
}

export function recordLoginFailure(key: string) {
  const now = Date.now();
  const bucket = bucketFor(key, now);
  bucket.failures += 1;
  prune(now);
}

export function clearLoginFailures(key: string) {
  buckets.delete(key);
}

export function loginLimited(address: string, email: string) {
  const keys = loginAttemptKeys(address, email);
  const emailWait = loginRetryAfter(keys.emailKey, EMAIL_FAILURE_LIMIT);
  const addressWait = loginRetryAfter(keys.addressKey, ADDRESS_FAILURE_LIMIT);
  const retryAfterSeconds = Math.max(emailWait, addressWait);
  return { ...keys, retryAfterSeconds };
}

export function noteFailedLogin(address: string, email: string) {
  const keys = loginAttemptKeys(address, email);
  recordLoginFailure(keys.emailKey);
  recordLoginFailure(keys.addressKey);
  return loginLimited(address, email).retryAfterSeconds;
}
