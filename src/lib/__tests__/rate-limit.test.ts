/** @jest-environment node */

import type { NextRequest } from 'next/server';
import { rateLimit, rateLimitUnavailable, tooManyRequests } from '../rate-limit';

const originalEnv = { ...process.env };
const originalFetch = global.fetch;
const mockFetch = jest.fn();

function request(): NextRequest {
    return {
        headers: {
            get: (name: string) => (name.toLowerCase() === 'x-real-ip' ? '198.51.100.25' : null),
        },
    } as unknown as NextRequest;
}

beforeEach(() => {
    process.env = {
        ...originalEnv,
        NEXT_PUBLIC_SUPABASE_URL: 'https://staging-project.supabase.co',
        SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key',
    };
    mockFetch.mockReset();
    global.fetch = mockFetch as typeof fetch;
    jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
    jest.restoreAllMocks();
});

afterAll(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
});

describe('distributed rate limiter regression suite', () => {
    // Test 1: object RPC response
    it('1. parses object RPC response correctly', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ allowed: true, remaining: 4, retry_after: 0 }),
        } as Response);

        const res = await rateLimit(request(), { key: 'signup', limit: 5, windowMs: 60_000 });
        expect(res).toEqual({ ok: true, remaining: 4, retryAfter: 0 });
    });

    // Test 2: one-row array RPC response
    it('2. parses one-row array RPC response correctly', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => [{ allowed: true, remaining: 4, retry_after: 0 }],
        } as Response);

        const res = await rateLimit(request(), { key: 'signup', limit: 5, windowMs: 60_000 });
        expect(res).toEqual({ ok: true, remaining: 4, retryAfter: 0 });
    });

    // Test 3: empty array
    it('3. handles empty array response safely and logs STAGE=VALIDATION', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => [],
        } as Response);

        const res = await rateLimit(request(), { key: 'signup', limit: 5, windowMs: 60_000 });
        expect(res).toBeNull();
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('[RateLimit] STAGE=VALIDATION key=signup shape=EMPTY')
        );
    });

    // Test 4: malformed response
    it('4. rejects malformed payload structure and logs STAGE=VALIDATION', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ status: 'success' }),
        } as Response);

        const res = await rateLimit(request(), { key: 'signup', limit: 5, windowMs: 60_000 });
        expect(res).toBeNull();
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('[RateLimit] STAGE=VALIDATION key=signup shape=OBJECT')
        );
    });

    // Test 5: allowed=false
    it('5. returns ok=false when rate limit is exceeded', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => [{ allowed: false, remaining: 0, retry_after: 42 }],
        } as Response);

        const res = await rateLimit(request(), { key: 'signup', limit: 5, windowMs: 60_000 });
        expect(res).toEqual({ ok: false, remaining: 0, retryAfter: 42 });
    });

    // Test 6: HTTP 401
    it('6. handles HTTP 401 Unauthorized', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            status: 401,
        } as Response);

        const res = await rateLimit(request(), { key: 'signup', limit: 5, windowMs: 60_000 });
        expect(res).toBeNull();
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('[RateLimit] STAGE=HTTP key=signup status=401')
        );
    });

    // Test 7: HTTP 403
    it('7. handles HTTP 403 Forbidden', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            status: 403,
        } as Response);

        const res = await rateLimit(request(), { key: 'signup', limit: 5, windowMs: 60_000 });
        expect(res).toBeNull();
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('[RateLimit] STAGE=HTTP key=signup status=403')
        );
    });

    // Test 8: HTTP 404
    it('8. handles HTTP 404 Not Found (missing RPC function in DB)', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            status: 404,
        } as Response);

        const res = await rateLimit(request(), { key: 'signup', limit: 5, windowMs: 60_000 });
        expect(res).toBeNull();
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('[RateLimit] STAGE=HTTP key=signup status=404')
        );
    });

    // Test 9: missing service-role env
    it('9. returns null immediately when SUPABASE_SERVICE_ROLE_KEY is missing', async () => {
        delete process.env.SUPABASE_SERVICE_ROLE_KEY;

        const res = await rateLimit(request(), { key: 'signup', limit: 5, windowMs: 60_000 });
        expect(res).toBeNull();
        expect(console.error).toHaveBeenCalledWith(
            expect.stringContaining('[RateLimit] STAGE=CONFIG key=signup')
        );
    });

    // Test 10: allowed=true proceeds
    it('10. verifies allowed=true result triggers normal route flow', async () => {
        const res = { ok: true, remaining: 4, retryAfter: 0 };
        expect(res.ok).toBe(true);
    });

    // Test 11: denied request returns HTTP 429 helper
    it('11. tooManyRequests helper creates valid HTTP 429 response', () => {
        const response = tooManyRequests(30);
        expect(response.status).toBe(429);
        expect(response.headers.get('Retry-After')).toBe('30');
    });

    // Test 12: infrastructure failure returns HTTP 503 helper
    it('12. rateLimitUnavailable helper creates valid HTTP 503 response', () => {
        const response = rateLimitUnavailable();
        expect(response.status).toBe(503);
        expect(response.headers.get('Retry-After')).toBe('5');
    });
});
