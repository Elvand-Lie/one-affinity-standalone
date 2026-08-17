export type AIMessage = {
    role: 'system' | 'user' | 'assistant';
    content: string;
};

export interface AIRequestOptions {
    system?: string;
    messages: AIMessage[];
    maxTokens?: number;
    temperature?: number;
    jsonMode?: boolean;
}

export interface AIResult {
    content: string;
    provider: 'groq' | 'cerebras' | 'openrouter';
    model: string;
    latencyMs: number;
}

export class AIError extends Error {
    constructor(public status: 502 | 503, message?: string) {
        super(message || (status === 503 ? 'AI service is not configured.' : 'AI service is temporarily unavailable.'));
        this.name = 'AIError';
    }
}

export function isChatMessages(value: unknown, max: number, maxLength = 2_000): value is AIMessage[] {
    return Array.isArray(value)
        && value.length <= max
        && value.every((message) =>
            message
            && typeof message === 'object'
            && ('role' in message)
            && (message.role === 'user' || message.role === 'assistant' || message.role === 'system')
            && ('content' in message)
            && typeof message.content === 'string'
            && message.content.trim().length > 0
            && message.content.length <= maxLength
        );
}

interface ProviderConfig {
    name: 'groq' | 'cerebras' | 'openrouter';
    baseUrl: string;
    apiKey: string | undefined;
    model: string;
    extraHeaders?: Record<string, string>;
}

function getProviderConfigs(): ProviderConfig[] {
    const groqKey = process.env.GROQ_API_KEY?.trim();
    const cerebrasKey = process.env.CEREBRAS_API_KEY?.trim();
    const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();

    const configs: ProviderConfig[] = [];

    if (groqKey) {
        configs.push({
            name: 'groq',
            baseUrl: 'https://api.groq.com/openai/v1/chat/completions',
            apiKey: groqKey,
            model: process.env.GROQ_MODEL?.trim() || 'openai/gpt-oss-120b',
        });
    }

    if (cerebrasKey) {
        configs.push({
            name: 'cerebras',
            baseUrl: 'https://api.cerebras.ai/v1/chat/completions',
            apiKey: cerebrasKey,
            model: process.env.CEREBRAS_MODEL?.trim() || 'gpt-oss-120b',
        });
    }

    if (openRouterKey) {
        configs.push({
            name: 'openrouter',
            baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
            apiKey: openRouterKey,
            model: process.env.OPENROUTER_MODEL?.trim() || 'meta-llama/llama-3.3-70b-instruct',
            extraHeaders: {
                'HTTP-Referer': 'https://one-affinity-staging.vercel.app',
                'X-Title': 'One Affinity Staging',
            },
        });
    }

    return configs;
}

/**
 * Executes an AI completion request across Groq -> Cerebras -> OpenRouter failover chain.
 */
export async function executeAICompletion(options: AIRequestOptions): Promise<AIResult> {
    const providers = getProviderConfigs();
    if (providers.length === 0) {
        throw new AIError(503, 'AI service is not configured.');
    }

    const allMessages: AIMessage[] = [];
    if (options.system) {
        allMessages.push({ role: 'system', content: options.system });
    }
    allMessages.push(...options.messages);

    const errors: Array<{ provider: string; error: string }> = [];

    for (const provider of providers) {
        const startTime = Date.now();
        try {
            const requestBody: Record<string, unknown> = {
                model: provider.model,
                messages: allMessages,
                max_tokens: options.maxTokens || 600,
                temperature: options.temperature ?? 0.7,
            };

            if (options.jsonMode) {
                requestBody.response_format = { type: 'json_object' };
            }

            const response = await fetch(provider.baseUrl, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${provider.apiKey}`,
                    'Content-Type': 'application/json',
                    ...(provider.extraHeaders || {}),
                },
                body: JSON.stringify(requestBody),
                signal: AbortSignal.timeout(15_000),
            });

            if (!response.ok) {
                const status = response.status;
                const errText = await response.text().catch(() => '');
                console.warn(`[AI Failover] Provider ${provider.name} failed with HTTP ${status}: ${errText.slice(0, 200)}`);
                errors.push({ provider: provider.name, error: `HTTP ${status}` });
                continue; // Fail over to next provider
            }

            const data = await response.json() as {
                choices?: Array<{
                    message?: { content?: string };
                }>;
            };

            const content = data.choices?.[0]?.message?.content?.trim();
            if (!content) {
                console.warn(`[AI Failover] Provider ${provider.name} returned empty content.`);
                errors.push({ provider: provider.name, error: 'Empty content' });
                continue; // Fail over to next provider
            }

            const latencyMs = Date.now() - startTime;
            console.log(`[AI Success] Handled by ${provider.name} (${provider.model}) in ${latencyMs}ms`);

            return {
                content,
                provider: provider.name,
                model: provider.model,
                latencyMs,
            };
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : String(err);
            console.warn(`[AI Failover] Provider ${provider.name} threw error: ${message}`);
            errors.push({ provider: provider.name, error: message });
            continue; // Fail over to next provider
        }
    }

    console.error('[AI Exhausted] All AI providers failed:', errors);
    throw new AIError(502, 'AI service is temporarily unavailable.');
}
