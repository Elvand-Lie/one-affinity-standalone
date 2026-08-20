import { createHmac } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

export interface RateLimitOptions {
    key: string;
    limit: number;
    windowMs: number;
}

export interface RateLimitResult {
    ok: boolean;
    remaining: number;
    retryAfter: number;
}

export function getClientIp(request: NextRequest): string {
    const realIp = request.headers.get('x-real-ip');
    if (realIp) return realIp.trim();
    const forwarded = request.headers.get('x-forwarded-for');
    return forwarded?.split(',')[0].trim() || 'unknown';
}

export async function rateLimit(request: NextRequest, opts: RateLimitOptions): Promise<RateLimitResult | null> {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceRoleKey || opts.limit < 1 || opts.windowMs < 1_000) {
        console.error(`[RateLimit] STAGE=CONFIG key=${opts.key} msg="Missing environment variables or invalid options"`);
        return null;
    }

    const bucketKey = createHmac('sha256', serviceRoleKey)
        .update(`${opts.key}\0${getClientIp(request)}`)
        .digest('hex');

    try {
        const response = await fetch(`${supabaseUrl.replace(/\/$/, '')}/rest/v1/rpc/consume_rate_limit`, {
            method: 'POST',
            headers: {
                apikey: serviceRoleKey,
                Authorization: `Bearer ${serviceRoleKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                p_key: bucketKey,
                p_limit: opts.limit,
                p_window_seconds: Math.ceil(opts.windowMs / 1_000),
            }),
            signal: AbortSignal.timeout(3_000),
        });

        if (!response.ok) {
            console.error(`[RateLimit] STAGE=HTTP key=${opts.key} status=${response.status} msg="RPC returned non-2xx status"`);
            return null;
        }

        const payload = await response.json() as unknown;
        const result = Array.isArray(payload) ? payload[0] : payload;

        if (
            !result
            || typeof result !== 'object'
            || !('allowed' in result)
            || typeof result.allowed !== 'boolean'
            || !('remaining' in result)
            || typeof result.remaining !== 'number'
            || !('retry_after' in result)
            || typeof result.retry_after !== 'number'
        ) {
            const shapeCategory = Array.isArray(payload)
                ? (payload.length === 0 ? 'EMPTY' : 'ARRAY')
                : (typeof payload === 'object' && payload !== null ? 'OBJECT' : 'MALFORMED');
            console.error(`[RateLimit] STAGE=VALIDATION key=${opts.key} shape=${shapeCategory} msg="RPC response payload structure invalid"`);
            return null;
        }

        return {
            ok: result.allowed,
            remaining: result.remaining,
            retryAfter: result.retry_after,
        };
    } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error';
        console.error(`[RateLimit] STAGE=FETCH key=${opts.key} msg="${errorMsg}"`);
        return null;
    }
}

export function tooManyRequests(retryAfter: number): NextResponse {
    return NextResponse.json(
        { error: `Too many requests. Please try again in ${retryAfter}s.` },
        { status: 429, headers: { 'Retry-After': String(retryAfter) } }
    );
}

export function rateLimitUnavailable(): NextResponse {
    return NextResponse.json(
        { error: 'Rate limiting service is unavailable.' },
        { status: 503, headers: { 'Retry-After': '5' } }
    );
}
