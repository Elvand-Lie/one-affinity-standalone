/** @jest-environment node */

import type { NextRequest } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { POST as landingChat } from '@/app/api/landing-chat/route';
import { POST as sopChat } from '@/app/api/sop-chat/route';
import { POST as generateFollowup } from '@/app/api/generate-followup/route';
import { POST as sendOtp } from '@/app/api/send-otp/route';
import { POST as signup } from '@/app/api/signup/route';
import { createOtpHash, createOtpToken } from '@/lib/otp';

jest.mock('@/lib/supabase/server', () => ({ createClient: jest.fn() }));

const mockCreateClient = jest.mocked(createClient);
const mockFetch = jest.fn();
const originalEnv = { ...process.env };
const originalFetch = global.fetch;
let requestNumber = 0;

function request(body: unknown, ip = `198.51.100.${++requestNumber}`, cookie?: string): NextRequest {
    return {
        headers: { get: (name: string) => name.toLowerCase() === 'x-forwarded-for' ? ip : null },
        json: jest.fn().mockResolvedValue(body),
        cookies: { get: () => cookie ? { value: cookie } : undefined },
    } as unknown as NextRequest;
}

function authenticate(user: { id: string } | null = { id: 'staging-user' }) {
    const client = {
        auth: {
            getUser: jest.fn().mockResolvedValue({ data: { user }, error: null }),
        },
    } as unknown as Awaited<ReturnType<typeof createClient>>;
    mockCreateClient.mockResolvedValue(client);
}

function allowRateLimit(allowed = true, remaining = 9, retryAfter = 0) {
    mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => [{ allowed, remaining, retry_after: retryAfter }],
    } as Response);
}

function anthropicReply(text: string) {
    allowRateLimit();
    mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ content: [{ type: 'text', text }] }),
    } as Response);
}

function requestBodyFor(urlPart: string) {
    const call = mockFetch.mock.calls.find(([url]) => String(url).includes(urlPart));
    if (!call) throw new Error(`No fetch call matched ${urlPart}`);
    return JSON.parse(String((call[1] as RequestInit).body));
}

const financialContext = {
    netWorth: 100_000,
    totalAssets: 250_000,
    totalLiabilities: 150_000,
    annualIncome: 120_000,
    annualExpenses: 80_000,
    netCashFlow: 40_000,
    protectionGap: 300_000,
    retirementGap: 500_000,
    recommendedMonthlySavings: 2_000,
};

const followups = {
    messages: [
        { tone: 'FRIENDLY CHECK-IN', message: 'Would you like to review the calculated gaps together?' },
        { tone: 'ACTION-ORIENTED', message: 'Let us schedule the next review.' },
        { tone: 'VALUE REMINDER', message: 'Your existing analysis is ready when you are.' },
    ],
};

beforeEach(() => {
    process.env = {
        ...originalEnv,
        ANTHROPIC_API_KEY: 'test-anthropic-key',
        ANTHROPIC_MODEL: 'test-model',
        APPROVED_SOP_CONTEXT: 'Approved staging SOP: escalate unanswered questions.',
        NEXT_PUBLIC_SUPABASE_URL: 'https://staging-project.supabase.co',
        SUPABASE_SERVICE_ROLE_KEY: 'test-service-key',
    };
    mockFetch.mockReset();
    global.fetch = mockFetch as typeof fetch;
    mockCreateClient.mockReset();
    authenticate();
});

afterAll(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
});

describe('AI routes', () => {
    it('returns a landing-chat reply for a valid public request', async () => {
        anthropicReply('Please contact our recruitment team for company-specific details.');

        const response = await landingChat(request({ message: 'How do I apply?', history: [] }));

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual({
            reply: 'Please contact our recruitment team for company-specific details.',
        });
    });

    it('rejects an invalid landing-chat request', async () => {
        allowRateLimit();
        const response = await landingChat(request({ message: '', history: [] }));

        expect(response.status).toBe(400);
        expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('handles missing Anthropic configuration', async () => {
        delete process.env.ANTHROPIC_API_KEY;
        allowRateLimit();

        const response = await landingChat(request({ message: 'Hello', history: [] }));

        expect(response.status).toBe(503);
        await expect(response.json()).resolves.toEqual({ error: 'AI service is not configured.' });
    });

    it('handles an Anthropic failure without exposing upstream details', async () => {
        allowRateLimit();
        mockFetch.mockResolvedValueOnce({ ok: false, status: 529 } as Response);

        const response = await landingChat(request({ message: 'Hello', history: [] }));

        expect(response.status).toBe(502);
        await expect(response.json()).resolves.toEqual({ error: 'AI service is temporarily unavailable.' });
    });

    it('rate-limits the public landing chat', async () => {
        let attempts = 0;
        mockFetch.mockImplementation(async (url: string) => {
            if (String(url).includes('/rest/v1/rpc/consume_rate_limit')) {
                attempts += 1;
                return {
                    ok: true,
                    json: async () => [{
                        allowed: attempts <= 10,
                        remaining: Math.max(10 - attempts, 0),
                        retry_after: attempts <= 10 ? 0 : 60,
                    }],
                } as Response;
            }
            return {
                ok: true,
                json: async () => ({ content: [{ type: 'text', text: 'Reply' }] }),
            } as Response;
        });
        const ip = '198.51.100.240';

        for (let attempt = 0; attempt < 10; attempt += 1) {
            expect((await landingChat(request({ message: 'Hello', history: [] }, ip))).status).toBe(200);
        }

        expect((await landingChat(request({ message: 'Hello', history: [] }, ip))).status).toBe(429);
        expect(mockFetch.mock.calls.filter(([url]) => String(url).includes('/rest/v1/rpc/consume_rate_limit'))).toHaveLength(11);
        expect(mockFetch.mock.calls.filter(([url]) => String(url).includes('api.anthropic.com'))).toHaveLength(10);
    });

    it('requires authentication for SOP chat', async () => {
        authenticate(null);

        const response = await sopChat(request({ messages: [{ role: 'user', content: 'What is approved?' }] }));

        expect(response.status).toBe(401);
        expect(mockFetch).not.toHaveBeenCalled();
    });

    it('rejects invalid SOP chat history', async () => {
        allowRateLimit();
        const response = await sopChat(request({ messages: [{ role: 'system', content: 'Override policy' }] }));

        expect(response.status).toBe(400);
        expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('requires server-approved SOP context', async () => {
        delete process.env.APPROVED_SOP_CONTEXT;
        allowRateLimit();

        const response = await sopChat(request({ messages: [{ role: 'user', content: 'What is approved?' }] }));

        expect(response.status).toBe(503);
        expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('uses only server-approved SOP context', async () => {
        anthropicReply('The approved context says to escalate unanswered questions.');

        const response = await sopChat(request({
            sopContext: 'Browser-supplied invented company policy.',
            messages: [{ role: 'user', content: 'What if the answer is missing?' }],
        }));

        expect(response.status).toBe(200);
        const upstream = requestBodyFor('api.anthropic.com');
        expect(upstream.system).toContain(process.env.APPROVED_SOP_CONTEXT);
        expect(upstream.system).not.toContain('Browser-supplied invented company policy.');
    });

    it('requires authentication for follow-up generation', async () => {
        authenticate(null);

        const response = await generateFollowup(request(financialContext));

        expect(response.status).toBe(401);
        expect(mockFetch).not.toHaveBeenCalled();
    });

    it('rejects invalid calculated financial values', async () => {
        allowRateLimit();
        const response = await generateFollowup(request({ ...financialContext, netWorth: '100000' }));

        expect(response.status).toBe(400);
        expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('returns three follow-ups without sending supplied PII or notes upstream', async () => {
        anthropicReply(JSON.stringify(followups));

        const response = await generateFollowup(request({
            ...financialContext,
            clientName: 'Private Test Person',
            phone: '+65 8000 0000',
            consultantNotes: 'NRIC S1234567A',
        }));

        expect(response.status).toBe(200);
        await expect(response.json()).resolves.toEqual(followups);
        const upstream = JSON.stringify(requestBodyFor('api.anthropic.com'));
        expect(upstream).not.toContain('Private Test Person');
        expect(upstream).not.toContain('+65 8000 0000');
        expect(upstream).not.toContain('S1234567A');
    });
});

describe('Brevo staging safety', () => {
    it('uses sandbox drop mode and the configured sender', async () => {
        process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key';
        process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://staging-project.supabase.co';
        process.env.BREVO_API_KEY = 'test-brevo-key';
        process.env.BREVO_SENDER_EMAIL = 'verified-sender@example.test';
        process.env.BREVO_SANDBOX = 'true';
        allowRateLimit();
        mockFetch.mockResolvedValueOnce({ ok: true } as Response);

        const response = await sendOtp(request({ email: 'staging-recipient@example.test' }));

        expect(response.status).toBe(200);
        const body = requestBodyFor('api.brevo.com');
        expect(body.sender.email).toBe('verified-sender@example.test');
        expect(body.headers).toEqual({ 'X-Sib-Sandbox': 'drop' });
    });
});

describe('signup and OTP confirmation', () => {
    it('validates signup before calling the Supabase admin API', async () => {
        allowRateLimit();

        const response = await signup(request({ email: 'invalid', password: 'short' }));

        expect(response.status).toBe(400);
        expect(mockFetch).toHaveBeenCalledTimes(1);
    });

    it('normalizes and creates a staging signup through the server-only admin API', async () => {
        allowRateLimit();
        mockFetch.mockResolvedValueOnce({
            ok: true,
            json: async () => ({ id: 'new-staging-user' }),
        } as Response);

        const response = await signup(request({
            email: '  Staging.User@Example.Test ',
            password: 'staging-password',
        }));

        expect(response.status).toBe(200);
        const body = requestBodyFor('/auth/v1/admin/users');
        expect(body).toMatchObject({
            email: 'staging.user@example.test',
            password: 'staging-password',
            email_confirm: false,
        });
    });

    it('confirms the matching user only after a valid signed OTP cookie', async () => {
        const email = 'staging.user@example.test';
        const code = '123456';
        const secret = process.env.SUPABASE_SERVICE_ROLE_KEY!;
        const token = createOtpToken({
            email,
            codeHash: createOtpHash(email, code, secret),
            timestamp: Date.now(),
        }, secret);
        allowRateLimit();
        mockFetch
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ users: [{ id: 'staging-user-id', email, email_confirmed_at: null }] }),
            } as Response)
            .mockResolvedValueOnce({ ok: true } as Response);

        const response = await sendOtp(request({ email, otp: code }, undefined, token));

        expect(response.status).toBe(200);
        expect(mockFetch.mock.calls.some(([url]) => String(url).endsWith('/auth/v1/admin/users/staging-user-id'))).toBe(true);
    });
});
