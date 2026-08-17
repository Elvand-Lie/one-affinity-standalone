/** @jest-environment node */

import type { NextRequest } from 'next/server';
import { rateLimit } from '../rate-limit';

const originalEnv = { ...process.env };
const originalFetch = global.fetch;
const mockFetch = jest.fn();

function request(): NextRequest {
    return {
        headers: {
            get: (name: string) => name.toLowerCase() === 'x-real-ip' ? '198.51.100.25' : null,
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
});

afterAll(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
});

describe('distributed rate limiter', () => {
    it('uses the service-role RPC and hashes the client bucket key', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => [{ allowed: true, remaining: 4, retry_after: 0 }],
        } as Response);

        await expect(rateLimit(request(), { key: 'signup', limit: 5, windowMs: 60_000 })).resolves.toEqual({
            ok: true,
            remaining: 4,
            retryAfter: 0,
        });

        expect(mockFetch).toHaveBeenCalledTimes(1);
        const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit];
        const body = JSON.parse(String(init.body));
        expect(url).toBe('https://staging-project.supabase.co/rest/v1/rpc/consume_rate_limit');
        expect(body).toMatchObject({ p_limit: 5, p_window_seconds: 60 });
        expect(body.p_key).toMatch(/^[0-9a-f]{64}$/);
        expect(body.p_key).not.toContain('198.51.100.25');
        expect((init.headers as Record<string, string>).Authorization).toBe('Bearer test-service-role-key');
    });

    it('returns the blocked result from the shared store', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => [{ allowed: false, remaining: 0, retry_after: 42 }],
        } as Response);

        await expect(rateLimit(request(), { key: 'landing-chat', limit: 10, windowMs: 60_000 })).resolves.toEqual({
            ok: false,
            remaining: 0,
            retryAfter: 42,
        });
    });

    it('fails closed when configuration or the RPC is unavailable', async () => {
        delete process.env.SUPABASE_SERVICE_ROLE_KEY;
        await expect(rateLimit(request(), { key: 'signup', limit: 5, windowMs: 60_000 })).resolves.toBeNull();

        process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-role-key';
        mockFetch.mockResolvedValueOnce({ ok: false } as Response);
        await expect(rateLimit(request(), { key: 'signup', limit: 5, windowMs: 60_000 })).resolves.toBeNull();
    });
});
