/** @jest-environment node */

import { executeAICompletion, isChatMessages, AIError } from '@/lib/ai-provider';

const originalEnv = { ...process.env };
const originalFetch = global.fetch;
const mockFetch = jest.fn();

beforeEach(() => {
    process.env = {
        ...originalEnv,
        GROQ_API_KEY: 'mock-groq-key',
        GROQ_MODEL: 'openai/gpt-oss-120b',
        CEREBRAS_API_KEY: 'mock-cerebras-key',
        CEREBRAS_MODEL: 'gpt-oss-120b',
        OPENROUTER_API_KEY: 'mock-openrouter-key',
        OPENROUTER_MODEL: 'meta-llama/llama-3.3-70b-instruct',
    };
    mockFetch.mockReset();
    global.fetch = mockFetch as unknown as typeof fetch;
});

afterAll(() => {
    process.env = originalEnv;
    global.fetch = originalFetch;
});

describe('ai-provider', () => {
    describe('isChatMessages', () => {
        it('validates a valid array of chat messages', () => {
            expect(isChatMessages([
                { role: 'user', content: 'Hello' },
                { role: 'assistant', content: 'Hi there' },
            ], 10)).toBe(true);
        });

        it('rejects non-array inputs', () => {
            expect(isChatMessages('not-an-array', 10)).toBe(false);
            expect(isChatMessages(null, 10)).toBe(false);
            expect(isChatMessages({}, 10)).toBe(false);
        });

        it('rejects messages exceeding max count or empty content', () => {
            expect(isChatMessages([{ role: 'user', content: ' ' }], 10)).toBe(false);
            expect(isChatMessages([
                { role: 'user', content: '1' },
                { role: 'assistant', content: '2' },
                { role: 'user', content: '3' },
            ], 2)).toBe(false);
        });

        it('rejects messages exceeding maxLength', () => {
            expect(isChatMessages([{ role: 'user', content: 'a'.repeat(50) }], 5, 20)).toBe(false);
        });
    });

    describe('executeAICompletion failover chain', () => {
        it('uses Groq as primary provider and succeeds', async () => {
            mockFetch.mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    choices: [{ message: { content: 'Groq primary response' } }],
                }),
            } as Response);

            const result = await executeAICompletion({
                messages: [{ role: 'user', content: 'Test prompt' }],
            });

            expect(result.provider).toBe('groq');
            expect(result.model).toBe('openai/gpt-oss-120b');
            expect(result.content).toBe('Groq primary response');
            expect(mockFetch).toHaveBeenCalledTimes(1);
            expect(mockFetch.mock.calls[0][0]).toContain('api.groq.com');
        });

        it('falls back to Cerebras when Groq returns HTTP 429 rate limit', async () => {
            // Groq 429
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 429,
                text: async () => JSON.stringify({ error: { message: 'Rate limit exceeded' } }),
            } as Response);

            // Cerebras 200
            mockFetch.mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    choices: [{ message: { content: 'Cerebras fallback response' } }],
                }),
            } as Response);

            const result = await executeAICompletion({
                messages: [{ role: 'user', content: 'Test prompt' }],
            });

            expect(result.provider).toBe('cerebras');
            expect(result.model).toBe('gpt-oss-120b');
            expect(result.content).toBe('Cerebras fallback response');
            expect(mockFetch).toHaveBeenCalledTimes(2);
            expect(mockFetch.mock.calls[0][0]).toContain('api.groq.com');
            expect(mockFetch.mock.calls[1][0]).toContain('api.cerebras.ai');
        });

        it('falls back to Cerebras when Groq returns HTTP 500 server error', async () => {
            // Groq 500
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 500,
                text: async () => 'Internal Server Error',
            } as Response);

            // Cerebras 200
            mockFetch.mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    choices: [{ message: { content: 'Cerebras recovery response' } }],
                }),
            } as Response);

            const result = await executeAICompletion({
                messages: [{ role: 'user', content: 'Test prompt' }],
            });

            expect(result.provider).toBe('cerebras');
            expect(result.content).toBe('Cerebras recovery response');
            expect(mockFetch).toHaveBeenCalledTimes(2);
        });

        it('falls back to OpenRouter when both Groq and Cerebras fail', async () => {
            // Groq network error
            mockFetch.mockRejectedValueOnce(new Error('Network connection failed'));

            // Cerebras 503
            mockFetch.mockResolvedValueOnce({
                ok: false,
                status: 503,
                text: async () => 'Service Unavailable',
            } as Response);

            // OpenRouter 200
            mockFetch.mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    choices: [{ message: { content: 'OpenRouter tertiary response' } }],
                }),
            } as Response);

            const result = await executeAICompletion({
                messages: [{ role: 'user', content: 'Test prompt' }],
            });

            expect(result.provider).toBe('openrouter');
            expect(result.model).toBe('meta-llama/llama-3.3-70b-instruct');
            expect(result.content).toBe('OpenRouter tertiary response');
            expect(mockFetch).toHaveBeenCalledTimes(3);
            expect(mockFetch.mock.calls[2][0]).toContain('openrouter.ai');
        });

        it('falls back when upstream returns empty or unparsable content', async () => {
            // Groq empty content
            mockFetch.mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({ choices: [{ message: { content: '' } }] }),
            } as Response);

            // Cerebras 200 valid
            mockFetch.mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => ({
                    choices: [{ message: { content: 'Valid Cerebras content' } }],
                }),
            } as Response);

            const result = await executeAICompletion({
                messages: [{ role: 'user', content: 'Test prompt' }],
            });

            expect(result.provider).toBe('cerebras');
            expect(result.content).toBe('Valid Cerebras content');
        });

        it('throws AIError 502 when all providers fail', async () => {
            mockFetch.mockRejectedValue(new Error('Downstream unreachable'));

            await expect(executeAICompletion({
                messages: [{ role: 'user', content: 'Test prompt' }],
            })).rejects.toThrow(AIError);

            await expect(executeAICompletion({
                messages: [{ role: 'user', content: 'Test prompt' }],
            })).rejects.toMatchObject({ status: 502 });
        });

        it('throws AIError 503 when no AI provider keys are configured', async () => {
            delete process.env.GROQ_API_KEY;
            delete process.env.CEREBRAS_API_KEY;
            delete process.env.OPENROUTER_API_KEY;

            await expect(executeAICompletion({
                messages: [{ role: 'user', content: 'Test prompt' }],
            })).rejects.toMatchObject({ status: 503, message: 'AI service is not configured.' });
            expect(mockFetch).not.toHaveBeenCalled();
        });
    });
});
