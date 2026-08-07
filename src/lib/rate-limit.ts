/*
 * Lightweight in-memory rate limiter (sliding window).
 *
 * Suitable for a single-process Node deployment (self-hosted / PM2). For a
 * multi-instance or serverless deployment, back this with Redis/Upstash instead.
 *
 * Usage:
 *   const rl = rateLimit(request, { key: 'send-otp', limit: 5, windowMs: 60_000 });
 *   if (!rl.ok) return tooManyRequests(rl.retryAfter);
 */

import { NextRequest, NextResponse } from 'next/server';

type Bucket = { count: number; resetAt: number };

// Module-level store persists across requests within the same process.
const store = new Map<string, Bucket>();

// Occasionally sweep expired buckets so the map does not grow unbounded.
let lastSweep = Date.now();
function sweep(now: number) {
    if (now - lastSweep < 60_000) return;
    lastSweep = now;
    for (const [k, b] of store) {
        if (b.resetAt <= now) store.delete(k);
    }
}

export function getClientIp(request: NextRequest): string {
    const xff = request.headers.get('x-forwarded-for');
    if (xff) return xff.split(',')[0].trim();
    return request.headers.get('x-real-ip') || 'unknown';
}

export interface RateLimitOptions {
    key: string;        // logical bucket name, e.g. 'send-otp'
    limit: number;      // max requests per window
    windowMs: number;   // window size in milliseconds
}

export interface RateLimitResult {
    ok: boolean;
    remaining: number;
    retryAfter: number; // seconds until window resets
}

export function rateLimit(request: NextRequest, opts: RateLimitOptions): RateLimitResult {
    const now = Date.now();
    sweep(now);

    const ip = getClientIp(request);
    const bucketKey = `${opts.key}:${ip}`;
    const existing = store.get(bucketKey);

    if (!existing || existing.resetAt <= now) {
        store.set(bucketKey, { count: 1, resetAt: now + opts.windowMs });
        return { ok: true, remaining: opts.limit - 1, retryAfter: 0 };
    }

    if (existing.count >= opts.limit) {
        return { ok: false, remaining: 0, retryAfter: Math.ceil((existing.resetAt - now) / 1000) };
    }

    existing.count += 1;
    return { ok: true, remaining: opts.limit - existing.count, retryAfter: 0 };
}

export function tooManyRequests(retryAfter: number): NextResponse {
    return NextResponse.json(
        { error: `Too many requests. Please try again in ${retryAfter}s.` },
        { status: 429, headers: { 'Retry-After': String(retryAfter) } }
    );
}
