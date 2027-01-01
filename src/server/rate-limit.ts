import { TRPCError } from "@trpc/server";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5000;

export type Limit = { name: string; max: number; windowMs: number };

export function consume(key: string, limit: Limit, now = Date.now()) {
  const id = `${limit.name}:${key}`;
  const bucket = buckets.get(id);

  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    }
    buckets.set(id, { count: 1, resetAt: now + limit.windowMs });
    return true;
  }

  bucket.count += 1;
  return bucket.count <= limit.max;
}

export function clientKey(headers: Headers, userId?: string) {
  if (userId) return `u:${userId}`;
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return `ip:${forwarded ?? headers.get("x-real-ip") ?? "unknown"}`;
}

export function enforce(key: string, limit: Limit) {
  if (!consume(key, limit)) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "Slow down a little and try again in a minute.",
    });
  }
}

export const LIMITS = {
  read: { name: "read", max: 120, windowMs: 60_000 },
  write: { name: "write", max: 30, windowMs: 60_000 },
  lookup: { name: "lookup", max: 40, windowMs: 60_000 },
  preview: { name: "preview", max: 6, windowMs: 60_000 },
  plan: { name: "plan", max: 8, windowMs: 60_000 },
} satisfies Record<string, Limit>;
